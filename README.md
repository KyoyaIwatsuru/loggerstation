# LoggerStation

Open Sensing Platform for Human-Activity Recognition

![](https://i.gyazo.com/1c66fb2d77435e2d6c1ee6a15faee83e.png)

## How to run this software

Download an executable file from [Release Page](https://github.com/shoya140/loggerstation/releases) or
```
$ git clone https://github.com/shoya140/loggerstation.git
$ cd loggerstation

$ conda env create --file conda.yaml  # py35 will be created
$ source activate py35

$ npm install
$ npm run
```

## How to install community plugins

Copy the plugin into a ``plugins`` directory.
* https://github.com/shoya140/tobii-pro
* https://github.com/shoya140/tobii-4c
* https://github.com/shoya140/smi-redn
* https://github.com/shoya140/gaze-streamer
* https://github.com/shoya140/mcq-confidence

## How to develop a plugin

As shown in [a sample plugin](https://github.com/shoya140/loggerstation/tree/master/plugins/sample), minimum requirements are ``interface.json`` and ``main.py``.

**interface.json**

```
{
    "name": "sample",
    "description": "Sample code for LoggerStation's plugin",
    "apis": ["connect", "disconnect"],
    "streams": ["raw"],
    "recording_files": [
        ["sample_raw.csv", "#timestamp,value"],
    ]
}

```

Then LoggerStation creates following API endpoints

* ``http://localhost:8765/sample/connect/``
* ``http://localhost:8765/sample/disconnect/``

and following web socket endpoints:

* ``ws://localhost:8765/sample/raw/``

and following log file:

* ``~/loggerstation/%Y-%m-%d_%H-%M-%S.%f/sample_raw.csv``

**sample.py**

```
import os
import sys

from interface import LSPlugin
from interface import LSRecorder

class SamplePlugin(LSPlugin):

    def __init__(self):
        self.cd = os.path.dirname(__file__)
        super().__init__(interface_path=os.path.join(self.cd, "interface.json"))

    def connect(self, arguments):
        check = super().connect()
        if check["response"] != "":
            return check

        # codes for connecting a sensor
        self.sensor = SampleSensor(callback=self.on_raw_event)
        self.sensor.start()

        # returning a response
        return {"response": "succeeded"}

    def disconnect(self, arguments):
        check = super().disconnect()
        if check["response"] != "":
            return check

        # codes for disconnecting a sensor
        self.sensor.stop()

        # returning a response
        return {"response": "succeeded"}

    def on_raw_event(self, data):
        super().stream("raw", data)
        if LSRecorder().is_recording:
            LSRecorder().write_to("sample_raw.csv", data, flush=False)
```
