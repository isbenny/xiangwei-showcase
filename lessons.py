"""Generate three silent, captioned lesson clips. Requires Pillow and FFmpeg."""
import os, subprocess
from functools import lru_cache
from PIL import Image,ImageDraw,ImageFont

lessons = [
 ['校园花圃里的周长与面积','长','宽','面积','6 米','4 米','24 平方米','（6 ＋ 4）× 2 ＝ 20 米','围一圈就是周长，长和宽各算两次。','把花圃铺满才是面积。6 × 4 ＝ 24 平方米。'],
 ['售后工单分派','接收','检查','处理','设备花屏','缺序列号','待补资料','资料不全  →  先补充','缺少序列号时，记录已有信息，提示补充凭证。','核对凭证后再判断保修范围，避免过早承诺。'],
 ['一次函数的变化','x = 0','x = 1','x = 2','y = 1','y = 3','y = 5','y = 2x + 1','每当 x 增加 1，函数值 y 就增加 2。','代入 x = 4，得到 2 × 4 + 1 = 9。']
]
@lru_cache
def font(size):
    return ImageFont.truetype(os.environ.get('XW_FONT','/System/Library/Fonts/STHeiti Medium.ttc'),size)
# The boundary and unit squares share the same scale and chapter markers as the lesson.
def garden(frame, lesson):
    for x in range(0,960,28):
        ctx.line((x,0,x,485), fill='#192e5d')
    for y in range(0,485,28):
        ctx.line((0,y,960,y), fill='#192e5d')
    label(48,40,'向唯课堂   /   小学数学',21,'#c5dcff')
    area = frame >= 153
    caption = '铺一面，算面积' if area else ('围一圈，算周长' if frame>=100 else '校园花圃')
    label(48,141,caption,41)
    label(48,218,'6 × 4 ＝ 24 平方米' if area else (lesson[7] if frame>=100 else '长 6 米，宽 4 米'),30,'#a3f4d4' if area else '#ffdc91')
    label(48,286,'一格代表 1 平方米' if area else ('两条长 ＋ 两条宽' if frame>=100 else '两组对边分别相等'),23,'#c5dcff')
    x,y,d=530,128,50
    label(x+124,y-44,'6 米',24,'#ffdc91')
    label(x+315,y+84,'4 米',24,'#ffdc91')
    for j in range(24):
        a=x+j%6*d;b=y+j//6*d
        ctx.rectangle((a,b,a+d,b+d),fill=('#256a60' if j<frame-153 else '#174d4d') if area else '#1a4b4c',outline='#73b6ac' if area else '#1a4b4c',width=1)
        if not area:
            ctx.ellipse((a+13,b+18,a+33,b+38),fill='#29755b')
            ctx.ellipse((a+20,b+15,a+34,b+29),fill=['#ffe3a5','#ffafa4','#ffc666','#f3fbf5'][((j%6)*3+j//6)%4])
            ctx.ellipse((a+24,b+19,a+30,b+25),fill='#bc6136')
        elif j<frame-153:label(a+12,b+12,str(j+1),18)
    points=[(x,y),(x+300,y),(x+300,y+200),(x,y+200),(x,y)]
    if not area:
        remain=1000*min(1,max(0,(frame-25)/74))
        for (a,b),(c,e) in zip(points,points[1:]):
            size=abs(c-a)+abs(e-b)
            t=min(1,max(0,remain/size))
            if t:ctx.line((a,b,a+(c-a)*t,b+(e-b)*t),fill='#ffce6e',width=6)
            remain-=size
    label(48,407,'用手沿着花圃走一圈，走过了哪几条边？' if frame<100 else lesson[8 if not area else 9],27)

for k,lesson in enumerate(lessons):
    if os.environ.get('XW_LESSON') not in (None,str(k)): continue
    proc=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-s','960x540','-pix_fmt','rgb24','-framerate','10','-i','-','-vcodec','libx264','-pix_fmt','yuv420p','-crf','21','-movflags','+faststart',f'lesson{k}.mp4'],stdin=subprocess.PIPE)
    for frame in range(210):
        im=Image.new('RGB',(960,540),['#0e2051','#113e44','#342561'][k])
        ctx=ImageDraw.Draw(im)
        def label(x,y,t,size,color='#ffffff'):
            ctx.text((x,y),t,font=font(size),fill=color)
        if k==0:
            garden(frame,lesson)
        else:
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
            label(50,402,['','按顺序确认现象、缺失信息和下一步动作。','观察 x 每增加 1 时，y 的变化。'][k] if frame<100 else lesson[8 if frame<153 else 9],27)
        ctx.rectangle((50,485,904,490),fill='#58679c')
        ctx.rectangle((50,485,50+854*frame/209,490),fill='#64efce')
        proc.stdin.write(im.tobytes())
    proc.stdin.close()
    assert proc.wait()==0
