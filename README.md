# Arfled: Ability Recognition Framework for Learning and Education

## How to run this software

Download an executable file from [Release Page](https://github.com/shoya140/ARFLED2/releases) or
```
$ git clone https://github.com/shoya140/Arfled.git
$ cd Arfled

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

As shown in [a sample plugin](https://github.com/shoya140/Arfled/tree/master/plugins/sample), minimum requirements are ``interface.json`` and ``main.py``.

**interface.json**

```
{
    "name": "sample",
    "description": "Sample code for Arfled plugin",
    "apis": ["connect", "disconnect"],
    "streams": ["raw", "filtered"],
    "recording_files": [
        ["sample_raw.csv", "#timestamp,value"],
    ]
}

```

Then Arfled creates following API endpoints

* ``http://localhost:8765/sample/connect/``
* ``http://localhost:8765/sample/disconnect/``

and following web socket endpoints:

* ``ws://localhost:8765/sample/raw/``
* ``ws://localhost:8765/sample/filtered/``

and following log file:

* ``~/arfled/%Y-%m-%d_%H-%M-%S.%f/sample_raw.csv``

**sample.py**

```
import os
import sys

sys.path.append(os.path.join(os.path.dirname(__file__), "../../app/lib/"))
from lib import ArfledPlugin
from lib import ArfledRecorder

class SamplePlugin(ArfledPlugin):

    def __init__(self):
        self.cd = os.path.dirname(__file__)
        super().__init__(interface_path=os.path.join(self.cd, "interface.json"))

    def connect(self):
        check = super().connect()
        if check["response"] != "succeeded":
            return check

        # codes for connecting a sensor ....
        return True

    def disconnect(self):
        check = super().disconnect()
        if check["response"] != "succeeded":
            return check

        # codes for connecting a sensor ....
        return True

    def on_raw_event(self, data):
        self.stream("raw", data)
        if ArfledRecorder().is_recording:
            ArfledRecorder().write_to("sample_raw.csv", data, flush=False)

        # Codes fo filtering data
        self.stream("filtered", data)
```
