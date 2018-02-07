# coding: utf-8

import os
import sys
import glob
import json
import socket
import inspect
import tornado.web
import tornado.httpserver
import tornado.ioloop
from tornado.options import define, options
from importlib.machinery import SourceFileLoader

sys.path.append(os.path.join(os.path.dirname(__file__), "lib"))
from lib import ArfledPlugin  # noqa
from lib import ArfledRecorder  # noqa

define("port", default=8765, help="run on the given port", type=int)
define("debug", default=False, help="autoreload for debug", type=bool)
docs = {}


class IndexViewHandler(tornado.web.RequestHandler):
    def get(self):
        self.render("index.html", docs=docs)


class DocsViewHandler(tornado.web.RequestHandler):
    def get(self):
        self.render("docs.html", docs=docs)


class StreamViewHandler(tornado.web.RequestHandler):
    def get(self):
        url = self.get_argument("url")
        self.render("stream.html", url=url)


class RecordingRequestHandler(tornado.web.RequestHandler):

    def get(self, query="status"):
        self.set_header("Access-Control-Allow-Origin", "*")
        if query == "start":
            if ArfledRecorder().start_reocrding():
                self.write("succeeded")
            else:
                self.write("failure")
        elif query == "stop":
            if ArfledRecorder().stop_recording():
                self.write("succeeded")
            else:
                self.write("failure")
        elif query == "capture":
            if ArfledRecorder().capture():
                self.write("succeeded")
            else:
                self.write("failure")
        elif query == "artifact":
            data = self.get_argument("data", "")
            if ArfledRecorder().artifact(data):
                self.write("succeeded")
            else:
                self.write("failure")
        else:
            self.write(json.dumps({"is_recording": ArfledRecorder().is_recording}))


class Application(tornado.web.Application):
    def __init__(self, handlers):
        handlers = handlers
        settings = {
            "template_path": rp("templates"),
            "static_path": rp("assets"),
            "static_url_prefix": "/assets/",
            "debug": options.debug}
        tornado.web.Application.__init__(self, handlers, **settings)


def rp(relative_path):
    try:
        base_path = sys._MEIPASS
    except Exception:
        base_path = os.path.dirname(__file__)
    return os.path.join(base_path, relative_path)


def plugin_path():
    try:
        base_path = sys._MEIPASS
    except Exception:
        base_path = os.path.join(os.path.dirname(__file__), "..")
    return os.path.join(base_path, "plugins", "*", "main.py")


def main():

    tornado.options.parse_command_line()
    try:
        hostname = socket.gethostbyname(socket.gethostname())
    except Exception:
        hostname = 'localhost'
    port = options.port
    port_env = os.environ.get("PORT")
    if port_env:
        port = port_env

    # Dynamic plugin loading

    handlers = [
        (r"/", IndexViewHandler),
        (r"/docs/?", DocsViewHandler),
        (r"/stream/?", StreamViewHandler),
        (r"/recording/(\w+)/?", RecordingRequestHandler)
    ]

    module_loaded = ["ArfledPlugin"]  # TODO
    for g in glob.glob(plugin_path()):
        module = SourceFileLoader("main", g).load_module()
        for s in inspect.getmembers(module, inspect.isclass):
            if issubclass(s[1], ArfledPlugin) and s[0] not in module_loaded:
                p = s[1]()
                docs[p.name] = {"description": p.description, "request": [], "web_socket": []}
                for k, v in p.request_handlers.items():
                    handlers.append((r"/"+p.name+"/"+k+"/?", v))
                    docs[p.name]["request"].append("http://"+hostname+":"+str(port)+"/"+p.name+"/"+k+"/")
                for k, v in p.web_socket_handlers.items():
                    handlers.append((r"/"+p.name+"/"+k+"/?", v))
                    docs[p.name]["web_socket"].append("ws://"+hostname+":"+str(port)+"/"+p.name+"/"+k+"/")
            module_loaded.append(s[0])

    # Start tornado server

    print(">> Application is running. Please access to http://"
          + hostname + ":" + str(port), flush=True)
    if options.debug:
        print("routes:", docs)

    server = tornado.httpserver.HTTPServer(Application(handlers))
    server.listen(options.port)
    tornado.ioloop.IOLoop.instance().start()


if __name__ == '__main__':
    main()
