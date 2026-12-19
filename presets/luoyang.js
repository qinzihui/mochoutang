// Shot tuples are [end second, from, to, focus, vertical FOV]. Coordinates are [u,d,altitude].
const trajectories={
 bai:{author:'白居易',title:'魏王堤',
 lines:['花寒懒发鸟慵啼','信马闲行到日西','何处未春先有思','柳条无力魏王堤'],
 shots:[
 [20,[260,48,154],[215,38,147],[0,-72,139],44],
 [40,[229,21,132.6],[227,18,132.1],[224,15,132.7],31],
 [65,[242,12,131.35],[216,12,131.35],[191,14,130],62],
 [85,[214,15,129.39],[211,15,129.28],[213,12,129.44],40],
 [105,[206,17,130.2],[205,15,130.09],[204,15,131.1],32],
 [120,[202,4,129.6],[201,4,129.3],[0,-55,135],44]]},
 wei:{author:'韦庄',title:'菩萨蛮 · 洛阳城里春光好',
 lines:['洛阳城里春光好','洛阳才子他乡老','柳暗魏王堤','此时心转迷','桃花春水渌','水上鸳鸯浴','凝恨对残晖','忆君君不知'],
 shots:[
 [20,[357,111,186],[296,82,167],[33,-5,130],48],
 [40,[243,12,130.57],[226,12,130.57],[211,12,130.5],63],
 [60,[231,23,129.1],[226,21,129.9],[224,16,131.5],48],
 [80,[236,22,128.24],[235,24,128.07],'ducks',28],
 [105,[221,2,128.53],[214,1,128.4],'sun',43],
 [120,[210,24,129],[208,23,128.62],[109,16,131],50]]}
}

const presets={
 meng:{id:'meng',title:'洛桥晚望',author:'孟郊',era:'元和初年',date:'0807-01-02',time:'19:21:00',
  lines:['天津桥下冰初结','洛阳陌上人行绝','榆柳萧疏楼阁闲','月明直见嵩山雪'],
  marks:[0,30,60,90,120],targetFrame:'world',spawn:8,heading:[115.36,-2],weather:'晴',air:{humidity:32,vis:205},memory:{snow:2,peak:42,ice:.51,heat:-3},astronomy:null,
  phenology:'初冰 · 榆柳落叶',landmarks:[0,8,9],resources:[],note:'沿用旧作的示例夜晚。儒略历 806 年 12 月 29 日换算为推算公历 807 年 1 月 2 日。作诗时刻未详。',
  shots:[[34,[0,-98,135.2],[0,-36,135.2],[44070,20940,1489],54],[65,[8,-32,135.2],[8,-25,135.2],[44070,20940,1489],24],[120,[8,-25,135.2],[8,-25,135.2],[41000,25800,1430],6]]},
 bai:{...trajectories.bai,id:'bai',era:'中唐',date:'0829-03-03',time:'16:18:00',weather:'多云',air:{cloud:.32},
  marks:[0,40,65,90,120],subjects:{1:"perch",4:"bud"},horseShots:{2:"saddle",3:"side"},spawn:1,heading:null,ride:true,phenology:'柳芽 · 早春',astronomy:null,landmarks:[1,2,0],resources:[],note:'以早春物候推演信马闲行。年代与钟点均为模拟。'},
 wei:{...trajectories.wei,id:'wei',era:'晚唐',date:'0880-04-27',time:'17:46:00',weather:'晴',
  marks:[0,10,20,31,40,60,80,105,120],spawn:1,heading:null,phenology:'柳暗 · 花落',astronomy:null,landmarks:[1,2,3,4],resources:[],note:'以晚唐春日推演词中景物，非确切创作年月。'}
}
const planned=[
 {id:'dufu-longmen',title:'游龙门奉先寺',author:'杜甫',region:'longmen'},
 {id:'bai-shangyang',title:'上阳白发人',author:'白居易',region:'shangyang-palace'},
 {id:'dumu-jingu',title:'金谷园',author:'杜牧',region:'jingu'},
 {id:'liu-peony',title:'赏牡丹',author:'刘禹锡',region:'peony-garden'}
]
