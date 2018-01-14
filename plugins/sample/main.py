# coding: utf-8

import os
import sys

cd = os.path.dirname(__file__)
sys.path.append(os.path.join(cd, "..", "..", "app", "lib"))
from lib import ArfledPlugin  # noqa
from lib import ArfledRecorder  # noqa

sys.path.append(cd)
from sensor import SampleSensor  # noqa


class SamplePlugin(ArfledPlugin):

    def __init__(self):
        super().__init__(interface_path=os.path.join(cd, "interface.json"))

    def connect(self):
        super().connect()
        self.sensor = SampleSensor(callback=self.on_raw_event)
        self.sensor.start()
        return True

    def disconnect(self):
        super().disconnect()
        self.sensor.stop()
        self.is_connected = False
        return True

    def on_raw_event(self, data):
        self.stream("raw", data)
        if ArfledRecorder().is_recording:
            ArfledRecorder().write_to("sample_raw.csv", data, flash=False)
