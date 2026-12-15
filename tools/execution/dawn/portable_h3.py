"""Run the unmodified offline engine with the FFmpeg bundled by imageio."""
from pathlib import Path
import sys
import imageio_ffmpeg

if __name__=='__main__':
    sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
    import fl2va
    fl2va.FFMPEG=Path(imageio_ffmpeg.get_ffmpeg_exe())
    fl2va.run()
