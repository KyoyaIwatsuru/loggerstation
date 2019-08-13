# coding: utf-8

import os
import sys
import glob
import json
import socket
import inspect
import asyncio
import tornado.web
import tornado.httpserver
import tornado.ioloop
from tornado.options import define, options
from importlib.machinery import SourceFileLoader
from tornado.platform.asyncio import AnyThreadEventLoopPolicy

from interface import LSPlugin
from interface import LSRecorder

define("port", default=8765, help="run on the given port", type=int)
define("debug", default=False, help="autoreload for debug", type=bool)
docs = {}
devices = {}


class IndexRequestHandler(tornado.web.RequestHandler):
    def set_default_headers(self):
        self.set_header("Access-Control-Allow-Origin", "*")
        self.set_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.set_header("Access-Control-Allow-Headers", "x-requested-with, origin, x-csrftoken, content-type, accept")

    def get(self):
        ds = {d: {"is_connected": p.is_connected, "is_supported": p.is_supported} for d, p in devices.items()}
        self.write(json.dumps({"docs": docs, "devices": ds, "is_recording": LSRecorder().is_recording}))


class RecordingRequestHandler(tornado.web.RequestHandler):
    def set_default_headers(self):
        self.set_header("Access-Control-Allow-Origin", "*")
        self.set_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.set_header("Access-Control-Allow-Headers", "x-requested-with, origin, x-csrftoken, content-type, accept")

    def get(self, query="status"):
        if query == "start":
            return self.write(json.dumps(LSRecorder().start_reocrding(arguments=self.request.arguments)))
        elif query == "stop":
            return self.write(json.dumps(LSRecorder().stop_recording()))
        elif query == "capture":
            return self.write(json.dumps(LSRecorder().capture()))
        elif query == "artifact":
            return self.write(json.dumps(LSRecorder().artifact(arguments=self.request.arguments)))
        else:
            self.write(json.dumps({"response": "succeeded",
                                   "is_recording": LSRecorder().is_recording}))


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
        (r"/", IndexRequestHandler),
        (r"/recording/(\w+)/?", RecordingRequestHandler)
    ]

    module_loaded = ["LSPlugin"]  # TODO
    for g in glob.glob(plugin_path()):
        module = SourceFileLoader("main", g).load_module()
        for s in inspect.getmembers(module, inspect.isclass):
            if issubclass(s[1], LSPlugin) and s[0] not in module_loaded:
                p = s[1]()
                docs[p.name] = {"description": p.description, "request": [], "web_socket": []}
                for k, v in p.request_handlers.items():
                    handlers.append((r"/"+p.name+"/"+k+"/?", v))
                    docs[p.name]["request"].append("http://"+hostname+":"+str(port)+"/"+p.name+"/"+k+"/")
                for k, v in p.web_socket_handlers.items():
                    handlers.append((r"/"+p.name+"/"+k+"/?", v))
                    docs[p.name]["web_socket"].append("ws://"+hostname+":"+str(port)+"/"+p.name+"/"+k+"/")
                if "connect" in p.request_handlers.keys():
                    devices[p.name] = p
            module_loaded.append(s[0])

    # Start tornado server

    print(">> Application is running. Please access to http://"
          + hostname + ":" + str(port), flush=True)

    asyncio.set_event_loop_policy(AnyThreadEventLoopPolicy())
    server = tornado.httpserver.HTTPServer(Application(handlers))
    server.listen(options.port)
    tornado.ioloop.IOLoop.current().start()


if __name__ == '__main__':
    main()
