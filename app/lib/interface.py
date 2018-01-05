# coding: utf-8

import json
import inspect
import tornado.web
import tornado.websocket


class Singleton(type):

    _instances = {}

    def __call__(cls, *args, **kwargs):
        if cls not in cls._instances:
            cls._instances[cls] = super(Singleton, cls).__call__(*args, **kwargs)
        else:
            cls._instances[cls].__init__(*args, **kwargs)
        return cls._instances[cls]


class ArfledPlugin(metaclass=Singleton):

    def __init__(self, interface_path):
        with open(interface_path) as f:
            interface = json.load(f)
        self.name = interface["name"]
        self.description = interface["description"]
        self.request_handlers = {}
        self.web_socket_handlers = {}
        for m in [x for x in inspect.getmembers(self) if x[0] in interface["api"]]:
            self.request_handlers[m[0]] = type(self.name.title()+m[0].title()+"RequestHandler", (RequestHandler, ), {"method": m[1]})
        for s in interface["stream"]:
            self.web_socket_handlers[s] = type(self.name.title()+s.title()+"WebSocketHandler", (WebSocketHandler, ), {})

    def stream(self, name, data):
        self.web_socket_handlers[name].stream(data)


class RequestHandler(tornado.web.RequestHandler):

    def get(self, query=""):
        self.set_header("Access-Control-Allow-Origin", "*")
        if self.method():  # is defined in Plugin class
            self.write("succeeded")
        else:
            self.clear()
            self.set_status(501, "error")
            self.finish("<html><body>error</body></html>")


class WebSocketHandler(tornado.websocket.WebSocketHandler):

    listeners = []

    def open(self):
        self.listeners.append(self)

    def on_close(self):
        self.listeners.remove(self)

    def check_origin(self, origin):
        return True

    def on_message(self, message):
        pass

    def stream(self, message):
        for l in self.listeners:
            self.write_message(message)
