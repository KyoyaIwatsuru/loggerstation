# coding: utf-8

import os
import sys

cd = os.path.dirname(__file__)
sys.path.append(os.path.join(cd, "../../app/lib/"))
from lib import ArfledPlugin

class SamplePlugin(ArfledPlugin):

    def __init__(self):
        super().__init__(interface_path=os.path.join(cd, "interface.json"))

    def connect(self):
        return True

    def disconnect(self):
        return True

    def start_recording(self):
        self.is_recording = True
        return True

    def stop_recording(self):
        self.is_recording = False
        return True

    def on_raw_event(self, data):
        self.stream("raw", data)
        self.stream("filtered", data)
