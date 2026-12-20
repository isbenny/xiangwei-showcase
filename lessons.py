"""Generate three silent, captioned lesson clips. Requires Pillow and FFmpeg."""
import os, subprocess
from functools import lru_cache
from PIL import Image,ImageDraw,ImageFont

lessons = [
 ['从访客到成交','访客','咨询','成交','1,200 人','300 人','60 人','60 ÷ 1,200 = 5%','计算全站成交率时，分母应该是全部访客。','咨询后的成交率是 60 ÷ 300，即 20%。'],
 ['售后工单分派','接收','检查','处理','设备花屏','缺序列号','待补资料','资料不全  →  先补充','缺少序列号时，记录已有信息，提示补充凭证。','核对凭证后再判断保修范围，避免过早承诺。'],
 ['一次函数的变化','x = 0','x = 1','x = 2','y = 1','y = 3','y = 5','y = 2x + 1','每当 x 增加 1，函数值 y 就增加 2。','代入 x = 4，得到 2 × 4 + 1 = 9。']
]
@lru_cache
def font(size):
    return ImageFont.truetype(os.environ.get('XW_FONT','/System/Library/Fonts/STHeiti Medium.ttc'),size)
for k,lesson in enumerate(lessons):
    proc=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-s','960x540','-pix_fmt','rgb24','-framerate','10','-i','-','-vcodec','libx264','-pix_fmt','yuv420p','-crf','21','-movflags','+faststart',f'lesson{k}.mp4'],stdin=subprocess.PIPE)
    for frame in range(210):
        im=Image.new('RGB',(960,540),['#0e2051','#113e44','#342561'][k])
        ctx=ImageDraw.Draw(im)
        def label(x,y,t,size,color='#ffffff'):
            ctx.text((x,y),t,font=font(size),fill=color)
        label(52,42,'向唯课堂   /   知识微课',21,'#aacaff')
        label(760,42,'0'+str(k+1)+'    /    03',20,'#aacaff')
        label(50,105,lesson[0] if frame<100 else lesson[7],50)
        for i in range(3):
            x=50+i*292
            if frame<i*25:continue
            y=205+max(0,i*25+10-frame)*3
            ctx.rounded_rectangle((x,y,x+270,y+139),14,fill='#ffffff' if frame>=100 or frame//25==i else '#d1dcff')
            label(x+24,y+20,lesson[1+i],24,'#4c6398')
            label(x+24,y+63,lesson[4+i],36,'#153574')
        label(50,402,['观察这三组数据，想一想它们之间的关系。','按顺序确认现象、缺失信息和下一步动作。','观察 x 每增加 1 时，y 的变化。'][k] if frame<100 else lesson[8 if frame<153 else 9],27)
        ctx.rectangle((50,485,904,490),fill='#58679c')
        ctx.rectangle((50,485,50+854*frame/209,490),fill='#64efce')
        proc.stdin.write(im.tobytes())
    proc.stdin.close()
    assert proc.wait()==0
