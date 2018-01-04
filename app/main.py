import os
import sys
import glob
import socket
import inspect
import tornado.web
import tornado.httpserver
import tornado.ioloop
from tornado.options import define, options
from importlib.machinery import SourceFileLoader

cd = os.path.dirname(__file__)
sys.path.append(os.path.join(cd, "./lib/"))

from interface import ArfledPlugin  # noqa

define("port", default=8765, help="run on the given port", type=int)
define("debug", default=False, help="autoreload for debug", type=bool)


class IndexViewHandler(tornado.web.RequestHandler):
    def get(self):
        self.render("index.html", handlers=handlers)


class Application(tornado.web.Application):
    def __init__(self, handlers):
        handlers = handlers
        settings = {
            "template_path": rp("template"),
            "static_path": rp("assets"),
            "debug": options.debug}
        tornado.web.Application.__init__(self, handlers, **settings)


def rp(relative_path):
    try:
        base_path = sys._MEIPASS
    except Exception:
        base_path = os.path.dirname(__file__)
    return os.path.join(base_path, relative_path)


if __name__ == '__main__':

    # Dynamic plugin loading

    handlers = [
        (r"/", IndexViewHandler),
    ]

    cd = os.path.dirname(__file__)
    for g in glob.glob(os.path.join(cd, "../plugins/*")):
        module = SourceFileLoader("main", g+"/main.py").load_module()
        for p in [s[1]() for s in inspect.getmembers(module, inspect.isclass) if issubclass(s[1], ArfledPlugin) and s[0] != "ArfledPlugin"]:
            for k, v in p.request_handlers.items():
                handlers.append((r"/"+p.name+"/"+k+"/?", v))
            for k, v in p.web_socket_handlers.items():
                handlers.append((r"/"+p.name+"/"+k+"/?", v))

    # Start tornado server

    tornado.options.parse_command_line()

    try:
        hostname = socket.gethostbyname(socket.gethostname())
    except Exception:
        hostname = 'localhost'
    port = options.port
    port_env = os.environ.get("PORT")
    if port_env:
        port = port_env
    print(">> Application is running. Please access to http://"
          + hostname + ":" + str(port))
    if options.debug:
        print("routes:", handlers)

    server = tornado.httpserver.HTTPServer(Application(handlers))
    server.listen(options.port)
    tornado.ioloop.IOLoop.instance().start()
