# تحويل صور السيارات إلى رسم كرتوني: تنعيم الألوان + تقليل درجاتها + خطوط تحديد غامقة
import cv2, numpy as np, sys, os, glob
src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
for f in sorted(glob.glob(os.path.join(src,'*.jpg'))):
    im=cv2.imread(f)
    sm=im
    for _ in range(2): sm=cv2.pyrMeanShiftFiltering(sm, 12, 28)
    # تشبّع أعلى قليلًا
    hsv=cv2.cvtColor(sm,cv2.COLOR_BGR2HSV); hsv[...,1]=cv2.add(hsv[...,1], (hsv[...,1]*0.25).astype(np.uint8)); sm=cv2.cvtColor(hsv,cv2.COLOR_HSV2BGR)
    # تقليل درجات الألوان
    lut=np.array([min(255,int(round(i/28)*28)) for i in range(256)],np.uint8); q=cv2.LUT(sm,lut)
    q=cv2.addWeighted(sm,0.45,q,0.55,0)
    # خطوط التحديد
    g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY); g=cv2.bilateralFilter(g,7,50,50)
    e=cv2.adaptiveThreshold(cv2.medianBlur(g,5),255,cv2.ADAPTIVE_THRESH_MEAN_C,cv2.THRESH_BINARY,11,8)
    # حذف النقط الصغيرة المبعثرة من الخطوط
    n,lab,st,_=cv2.connectedComponentsWithStats(255-e,connectivity=8)
    small=np.isin(lab,np.where(st[:,cv2.CC_STAT_AREA]<28)[0]); e[small]=255
    e=cv2.GaussianBlur(e,(3,3),0)
    res=(q.astype(np.uint16)*cv2.cvtColor(e,cv2.COLOR_GRAY2BGR)//255).astype(np.uint8)
    res=cv2.addWeighted(res,0.85,q,0.15,0)
    cv2.imwrite(os.path.join(out,os.path.basename(f)),res,[cv2.IMWRITE_JPEG_QUALITY,82])
