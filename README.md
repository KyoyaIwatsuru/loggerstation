# LoggerStation

Open Sensing Platform for Human-Activity Recognition

![](https://i.gyazo.com/1c66fb2d77435e2d6c1ee6a15faee83e.png)

## How to run this software

Develop
```
$ pipenv install # Install python packages
$ yarn install  # Install javascript packages.
$ yarn dev
```

Build
```
$ yarn build
```

## FAQs

* `$ yarn dev` fails with an error message suggesting "Only one usage of each socket address (protocol/network address/port) is normally permitted."
  * Run `$ yarn kill` to stop the old process.
* How can I re-install all python packages?
  * Run `$ pipenv --rm && pipenv install`
* How can I re-install all javascript packages?
  * Run `$ rm -rf node_modules && yarn install`

## How to install community plugins

Copy the plugin into a ``plugins`` directory.
* https://github.com/psyberlab/ls-tobii-pro
* https://github.com/psyberlab/ls-tobii-pro-mac
* https://github.com/psyberlab/ls-tobii-4c
* https://github.com/psyberlab/ls-smi-redn
* https://github.com/psyberlab/ls-gaze-streamer
* https://github.com/psyberlab/ls-mcq-confidence

## How to develop a plugin

As shown in [a sample plugin](https://github.com/psyberlab/loggerstation/tree/master/plugins/sample), minimum requirements are ``interface.json`` and ``main.py``.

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
