# Arfled: Ability Recognition Framework for Learning and Education

## How to run this software

Download an executable file from [Release Page](https://github.com/shoya140/ARFLED2/releases) or run ``$npm run start``

## How to install community plugins

Copy the plugin into a ``plugins`` directory. Package Manager is on the roadmap :)

## How to develop a plugin

```
.
├── README.md
├── interface.json
└── main.py
```

Minimum requirements for a plugin are ``interface.json`` and ``main.py``.

**interface.json**

```
{
    "name": "sample",
    "api": ["connect", "disconnect", "start_recording", "stop_recording"],
    "stream": ["raw", "filtered"]
}
```

Then Arfled creates following API endpoints

* ``http://localhost:8765/sample/connect/``
* ``http://localhost:8765/sample/disconnect/``
* ``http://localhost:8765/sample/start_recording/``
* ``http://localhost:8765/sample/stop_recording/``

and following web socket endpoints:

* ``ws://localhost:8765/sample/raw/``
* ``ws://localhost:8765/sample/filtered/``

**sample.py**

```
import os
import sys

cd = os.path.dirname(__file__)
sys.path.append(os.path.join(cd, "../../app/lib/"))
from lib import ArfledPlugin

class SamplePlugin(ArfledPlugin):

    def __init__(self):
        super().__init__(interface_path=os.path.join(cd, "interface.json"))
        self.is_recording = Flase

    def connect(self):
        # codes for connecting a sensor ....
        return True

    def disconnect(self):
        # codes for connecting a sensor ....
        return True

    def start_recording(self):
        self.is_recording = True
        self.prepare_recording("filename.csv", header="#timestamp, value")
        return True

    def stop_recording(self):
        self.is_recording = False
        return True

    def on_raw_event(self, data):
        self.stream("raw", data)
        if self.is_recording:
            self.write_to("filename.csv", data)

        # Codes fo filtering data
        self.stream("filtered", data)
```

Minimum requirements for a plugin is ``interface.json`` and ``main.py``. Please see [plugins/sample](/plugins/sample/)
