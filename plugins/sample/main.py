# coding: utf-8

import os
import sys

cd = os.path.dirname(__file__)
sys.path.append(os.path.join(cd, "..", "..", "app", "lib"))
from lib import ArfledPlugin  # noqa

sys.path.append(cd)
from sensor import SampleSensor  # noqa


class SamplePlugin(ArfledPlugin):

    def __init__(self):
        super().__init__(interface_path=os.path.join(cd, "interface.json"))
        self.is_connected = False
        self.is_recording = False
        self.sensor = SampleSensor(callback=self.on_raw_event)

    def connect(self):
        if self.is_connected:
            return False
        self.sensor.start()
        self.is_connected = True
        return True

    def disconnect(self):
        if not self.is_connected:
            return False
        self.sensor.stop()
        self.is_connected = False
        return True

    def start_recording(self):
        if self.is_recording:
            return False
        # super.start_recording()
        self.is_recording = True
        return True

    def stop_recording(self):
        if not self.is_recording:
            return False
        self.is_recording = False
        # super.stop_recording()
        return True

    def on_raw_event(self, data):
        self.stream("raw", data)
