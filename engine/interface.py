# coding: utf-8

import os
import json
import inspect
import tornado.web
import tornado.websocket
from datetime import datetime as dt
from PIL import ImageGrab


class Singleton(type):

    _instances = {}

    def __call__(cls, *args, **kwargs):
        if cls not in cls._instances:
            cls._instances[cls] = super(Singleton, cls).__call__(*args, **kwargs)
        else:
            cls._instances[cls].__init__(*args, **kwargs)
        return cls._instances[cls]


class LSRecorder(metaclass=Singleton):

    recording_dir = ""
    is_recording = False
    recording_files = []
    recording_queues = {}

    def start_reocrding(self, arguments):
        dt_string = dt.strftime(dt.now(), "%Y-%m-%d_%H-%M-%S.%f")
        if "directory" in arguments.keys():
            directory = arguments["directory"][0].decode('utf-8')
            self.recording_dir = os.path.join(os.path.expanduser('~'), "loggerstation", directory, dt_string)
        else:
            self.recording_dir = os.path.join(os.path.expanduser('~'), "loggerstation", dt_string)
        os.makedirs(self.recording_dir)
        for rf in self.recording_files:
            with open(os.path.join(self.recording_dir, rf[0]), "w") as f:
                f.write(rf[1]+"\n")
        self.is_recording = True
        self.click_count = 0

        with open(os.path.join(self.recording_dir, "capture.csv"), "w") as f:
            f.write("#timestamp,date_time,label\n")
        with open(os.path.join(self.recording_dir, "artifact.csv"), "w") as f:
            f.write("#timestamp,label\n")
        self.capture()
        return {"response": "succeeded", "recording_dir": self.recording_dir}

    def stop_recording(self):
        self.is_recording = False
        return {"response": "succeeded"}

    def capture(self):
        if self.recording_dir == "":
            return {"response": "failure",
                    "message": "Recording is not started yet."}

        self.click_count += 1
        img = ImageGrab.grab()
        img.save(os.path.join(self.recording_dir, str(self.click_count).zfill(3)+"_back.png"))
        with open(os.path.join(self.recording_dir, "capture.csv"), "a") as f:
            f.write("%d,%s,%d\n" % (dt.utcnow().timestamp()*1000, dt.strftime(dt.now(), "%Y-%m-%d_%H-%M-%S.%f"), self.click_count))
        return {"response": "succeeded"}

    def artifact(self, arguments):
        if self.recording_dir == "":
            return {"response": "failure",
                    "message": "Recording is not started yet."}

        with open(os.path.join(self.recording_dir, "artifact.csv"), "a") as f:
            f.write("%d,%s\n" % (dt.utcnow().timestamp()*1000, str(arguments)))
        return {"response": "succeeded"}

    def write_to(self, name, data, flush=True):
        if flush:
            with open(os.path.join(self.recording_dir, name), "a") as f:
                f.write(data+"\n")
        else:
            try:
                queue = self.recording_queues[name]
            except:  # noqa
                self.recording_queues[name] = []
                queue = self.recording_queues[name]
            queue.append(data+"\n")
            if len(queue) > 100:
                with open(os.path.join(self.recording_dir, name), "a") as f:
                    f.write("".join(queue))
                self.recording_queues[name] = []


class LSPlugin(metaclass=Singleton):

    listeners = {}

    def __init__(self, interface_path):
        with open(interface_path) as f:
            interface = json.load(f)
        self.name = interface["name"]
        self.description = interface["description"]
        self.request_handlers = {}
        self.web_socket_handlers = {}
        self.recording_files = interface["recording_files"]
        self.is_supported = True
        self.is_connected = False
        for m in [x for x in inspect.getmembers(self) if x[0] in interface["apis"] and x[0] != "status"]:
            self.request_handlers[m[0]] = type(self.name.title()+m[0].title()+"RequestHandler", (RequestHandler, ), {"method": m[1]})
        for s in interface["streams"]:
            self.listeners[s] = []
            self.web_socket_handlers[s] = type(self.name.title()+s.title()+"WebSocketHandler", (WebSocketHandler, ), {"listeners": self.listeners[s]})
        if "status" in interface["apis"]:
            self.request_handlers["status"] = type(self.name.title()+"StatusRequestHandler", (StatusRequestHandler, ), {"method": self.status})

    def connect(self):
        if not self.is_supported:
            return {"response": "failure",
                    "message": "The device is not supported."}
        if self.is_connected:
            return {"response": "succeeded",
                    "message": "The device is already connected."}

        LSRecorder().recording_files.extend(self.recording_files)
        self.is_connected = True
        return {"response": ""}

    def disconnect(self):
        if not self.is_supported:
            return {"response": "failure",
                    "message": "The device is not supported."}
        if not self.is_connected:
            return {"response": "succeeded",
                    "message": "The device is already disconnected."}

        for rf in self.recording_files:
            LSRecorder().recording_files.remove(rf)
        self.is_connected = False
        return {"response": ""}

    def calibrate(self):
        if not self.is_supported:
            return {"response": "failure",
                    "message": "The device is not supported."}
        if not self.is_connected:
            return {"response": "failure",
                    "message": "The device is not connected."}
        return {"response": ""}

    def status(self):
        return {"response": "succeeded",
                "is_connected": self.is_connected,
                "is_supported": self.is_supported}

    def stream(self, name, data):
        handler = self.web_socket_handlers[name]
        handler.ws_stream(handler, data)


class StatusRequestHandler(tornado.web.RequestHandler):

    def set_default_headers(self):
        self.set_header("Access-Control-Allow-Origin", "*")
        self.set_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.set_header("Access-Control-Allow-Headers", "x-requested-with, origin, x-csrftoken, content-type, accept")

    def get(self):
        self.write(json.dumps(self.method()))


class RequestHandler(tornado.web.RequestHandler):

    def set_default_headers(self):
        self.set_header("Access-Control-Allow-Origin", "*")
        self.set_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.set_header("Access-Control-Allow-Headers", "x-requested-with, origin, x-csrftoken, content-type, accept")

    def get(self, query=""):
        try:
            self.write(json.dumps(self.method(arguments=self.request.arguments)))
        except Exception as e:  # noqa
            self.write(json.dumps({"response": "error", "message": str(e)}))
            print(e)

    def post(self, query=""):
        try:
            self.write(json.dumps(self.method(arguments=json.loads(self.request.body.decode("utf-8")))))
        except Exception as e:  # noqa
            self.write(json.dumps({"response": "error", "message": str(e)}))
            print(e)

    def options(self):
        self.set_status(204)
        self.finish()


class WebSocketHandler(tornado.websocket.WebSocketHandler):

    def open(self):
        self.listeners.append(self)

    def on_close(self):
        self.listeners.remove(self)

    def check_origin(self, origin):
        return True

    def on_message(self, message):
        pass

    def ws_stream(self, message):
        for l in self.listeners:
            l.write_message(message)
