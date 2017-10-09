import os
import sys
import glob
import socket
import tornado.web
import tornado.httpserver
import tornado.ioloop
from tornado.options import define, options
from importlib.machinery import SourceFileLoader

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
        plugin_path = g + "/main.py"
        module = SourceFileLoader("main", plugin_path).load_module()
        handlers.extend(module.handlers)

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
