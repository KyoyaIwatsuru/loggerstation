# coding: utf-8

import os
import sys
from lib import ArfledPlugin  # noqa
from lib import ArfledRecorder  # noqa

sys.path.append(os.path.dirname(__file__))
from sensor import SampleSensor  # noqa


class SamplePlugin(ArfledPlugin):

    def __init__(self):
        self.cd = os.path.dirname(__file__)
        super().__init__(interface_path=os.path.join(self.cd, "interface.json"))

    def connect(self, arguments):
        check = super().connect()
        if check["response"] != "succeeded":
            return check

        self.sensor = SampleSensor(callback=self.on_raw_event)
        self.sensor.start()
        return {"response": "succeeded"}

    def disconnect(self, arguments):
        check = super().disconnect()
        if check["response"] != "succeeded":
            return check

        self.sensor.stop()
        return {"response": "succeeded"}

    def on_raw_event(self, data):
        super().stream("raw", data)
        if ArfledRecorder().is_recording:
            ArfledRecorder().write_to("sample_raw.csv", data, flush=False)
