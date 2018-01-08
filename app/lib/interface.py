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
        self.is_connected = False
        for m in [x for x in inspect.getmembers(self) if x[0] in interface["api"]]:
            self.request_handlers[m[0]] = type(self.name.title()+m[0].title()+"RequestHandler", (RequestHandler, ), {"method": m[1]})
        for s in interface["stream"]:
            self.web_socket_handlers[s] = type(self.name.title()+s.title()+"WebSocketHandler", (WebSocketHandler, ), {})
        self.request_handlers["status"] = type(self.name.title()+"StatusRequestHandler", (StatusRequestHandler, ), {"method": self.status})

    def status(self):
        return {"is_connected": self.is_connected}

    def start_recording(self):
        self.is_recording_master = True

    def stop_recording(self):
        self.is_recording_master = False

    def stream(self, name, data):
        handler = self.web_socket_handlers[name]
        handler.ws_stream(handler, data)


class StatusRequestHandler(tornado.web.RequestHandler):

    def get(self):
        self.set_header("Access-Control-Allow-Origin", "*")
        self.write(json.dumps(self.method()))


class RequestHandler(tornado.web.RequestHandler):

    def get(self, query=""):
        self.set_header("Access-Control-Allow-Origin", "*")
        try:
            if self.method():  # is defined in Plugin class
                self.write("succeeded")
            else:
                self.write("failure")
        except:  # noqa
            self.write("error")


class WebSocketHandler(tornado.websocket.WebSocketHandler):

    callbacks = []

    def open(self):
        self.callbacks.append(self.callback)

    def on_close(self):
        self.callbacks.remove(self.callback)

    def check_origin(self, origin):
        return True

    def on_message(self, message):
        pass

    def callback(self, message):
        self.write_message(message)

    def ws_stream(self, message):
        for c in self.callbacks:
            c(message)
