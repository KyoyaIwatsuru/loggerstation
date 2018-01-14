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

and following file:

* ``~/arfled/%Y-%m-%d_%H-%M-%S.%f/sample_raw.csv``

**sample.py**

```
import os
import sys

cd = os.path.dirname(__file__)
sys.path.append(os.path.join(cd, "../../app/lib/"))
from lib import ArfledPlugin
from lib import ArfledRecorder

class SamplePlugin(ArfledPlugin):

    def __init__(self):
        super().__init__(interface_path=os.path.join(cd, "interface.json"))

    def connect(self):
        super().connect()

        # codes for connecting a sensor ....
        return True

    def disconnect(self):
        super.disconnect()

        # codes for connecting a sensor ....
        return True

    def on_raw_event(self, data):
        self.stream("raw", data)
        if ArfledRecorder().is_recording:
            ArfledRecorder().write_to("sample_raw.csv", data)

        # Codes fo filtering data
        self.stream("filtered", data)
```

Minimum requirements for a plugin is ``interface.json`` and ``main.py``. Please see [plugins/sample](/plugins/sample/)
