"""blender -b --factory-startup --python tools/blender/build.py -- raptor [more looks]     writes rogue/models/<look>.glb"""
import importlib, os, sys, time, traceback
import bpy
here = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [here, os.path.join(here, 'fighters')]; sys.dont_write_bytecode = True
bpy.ops.wm.read_factory_settings(use_empty=True); bad = 0
for look in sys.argv[sys.argv.index('--') + 1:]:
    try: t = time.time(); importlib.import_module(look).build().write(os.path.join(here, '..', '..', 'rogue', 'models', look + '.glb')); print(f'{look}: {time.time() - t:.1f} s')
    except Exception: traceback.print_exc(); bad = 1
sys.stdout.flush(); os._exit(bad)
