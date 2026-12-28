# حزمة السوق والمزرعة: half (بسطة بريدة وميزان نحاس) وbuild (دكان نجار في سوق الدرعية) وsort (مزرعة تمر بالأحساء). الناتج half.bin
#   python3 khabsa/kits/half.py [مجلد الإخراج]      QUICK=1 للتجربة السريعة
# النقوش والقطع في kits/salt.py، والأسواق متخيّلة على الطراز النجدي بلا أسماء ولا علامات.
from salt import *
def pieces():
    b('mzl', shade(), 1, True, .7); b('tmr', dates(), .4, True, .8, seed=2); b('sqy', channel(), .5, True, .6); b('sdq', box_(), .6, True, .8); b('nkl0', palm(), 1.2, True, .8, seed=3); b('nkl1', nature.palm(1), 1.2, True, .8, seed=3); b('jrf', cliff(), 1.2, True, .7, seed=2); b('syr', belt(), .5, True, .6); b('mdr', mat(), .3, True, .3); b('tuft', nature.tuft(), .3, seed=7); b('flo', nature.flower(rgb('#FFF6E3'), rgb('#F49AB1')), .3, seed=8); b('skh', rocks(), .6, True, .8)
    b('dkn0', shop('strR', 0), .8, True, .8); b('dkn1', shop('strT', 1), .8, True, .8); b('bwb', gate(), .8, True, .8); b('tln', bench(), .8, True, .6); b('add', tools(), .3, True, .5); b('khb', timber(), .6, True, .8); b('twl', smalltable(), .5, True, .7); b('qrs', turntable(), .4, True, .4); b('khn', cellmat(), .2, False, .2); b('mkht', blueprint(), .4, False, .3); b('wjh', face(), .8, False, .6); b('khs', sack(), .5, True, .8); b('fns', floorlamp(), .5, True, .7)
    b('jhh', melon(), .6, True, .8); b('fkh', fruits(rgb('#DE3B32'), rgb('#C92E3E')), .5, True, .8); b('myz', scale_post(), .5, True, .6); b('ard', scale_beam(), .4, False, .5); b('kfh', pan(), .4, False, .5); b('lwh', board(), .5, False, .5)
if __name__ == '__main__': make('half', sheet, pieces, 70, ('win', 'rug', 'brass', 'tile', 'sadb'))
