'use strict'
const Model=(()=>{
const day=(d=new Date)=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000
function catalog(base,extra){
 const topics=Object.fromEntries(base.topics.map(t=>[t.id,t.name]))
 const words=base.words.map(w=>{
  const unit=w.curriculum?.E||'',g=Number(unit[0])||2
  const m=unit.match(/Module (\d+)/i),u=unit.match(/Unit[e]? (\d+)/i)
  const second={'My home':1,'In the bath':1,'My birthday':2,'My favourite food':2,'Yummy chocolate':2,'My animals':3,'I can jump':3,'At the circus':3,'My toys':4,'She has got blue eyes':4,'My holidays':5,'Itʹs windy!':5}
  const mod=m?.[1]||(g===3&&u?Math.ceil(+u[1]/2):g===2?second[unit.slice(3).replace(/\.$/,'')]:'')
  return {...w,grade:g,theme:topics[w.topics[0]]||'Тело и здоровье',book:unit?'Spotlight '+g+(mod?' · Модуль '+mod:' · '+unit.slice(3).replace(/, с\..*/,'').replace(/\.$/,'')):'',original:true}
 })
 const keys=new Set(words.map(w=>w.en))
 for(const line of extra.trim().split(/\r?\n/)){
  const [header,...pairs]=line.split('|')
  for(const entry of pairs){
   const parts=entry.match(/^(.+?) ([а-яё0-9].*)$/i)
   if(!parts)throw Error(entry)
   const [,en,ru]=parts
   if(keys.has(en))continue
   keys.add(en)
   words.push({en,ru,grade:+header[0],theme:header.slice(2),book:''})
  }
 }
 const corrections={"Italy": "Италия", "Poland": "Польша", "Portugal": "Португалия", "Russia": "Россия", "Mexico": "Мексика", "yellow": "жёлтый", "sausage": "сосиска, колбаса", "aeroplane": "самолёт", "how much": "сколько (о цене или количестве неисчисляемого)", "the UK": "Соединённое Королевство", "last": "прошлый, последний", "short": "короткий, невысокий", "small": "маленький (по размеру)", "little": "маленький (часто о возрасте)", "cookie": "печенье (амер.)", "biscuit": "печенье (брит.)", "football": "футбол (брит.)", "soccer": "футбол (амер.)", "rubber": "ластик (брит.)", "eraser": "ластик (амер.)", "begin": "начинать (урок, рассказ)", "start": "начинать (гонку, игру)", "yummy": "вкусный (разговорное «ням!»)", "tasty": "вкусный (о еде)", "thirsty": "испытывающий жажду", "brush": "щётка", "out of": "из (движение наружу)", "in": "в (внутри предмета)", "on": "на (на поверхности)"}, tags={"home": ["Spotlight 2 · Модуль 1"], "tree house": ["Spotlight 2 · Модуль 1"], "chair": ["Spotlight 2 · Модуль 1", "Spotlight 3 · Модуль 4"], "table": ["Spotlight 2 · Модуль 1"], "radio": ["Spotlight 2 · Модуль 1", "Spotlight 3 · Модуль 4"], "bed": ["Spotlight 2 · Модуль 1", "Spotlight 3 · Модуль 4"], "garden": ["Spotlight 2 · Модуль 1", "Spotlight 3 · Модуль 6", "Spotlight 4 · Модуль 6"], "kitchen": ["Spotlight 2 · Модуль 1", "Spotlight 3 · Модуль 6"], "bedroom": ["Spotlight 2 · Модуль 1", "Spotlight 3 · Модуль 6"], "house": ["Spotlight 2 · Модуль 1", "Spotlight 3 · Модуль 6"], "bathroom": ["Spotlight 2 · Модуль 1", "Spotlight 3 · Модуль 6"], "living room": ["Spotlight 2 · Модуль 1", "Spotlight 3 · Модуль 6"], "bath": ["Spotlight 2 · Модуль 1"], "window": ["Spotlight 2 · Модуль 1"], "door": ["Spotlight 2 · Модуль 1"], "village": ["Spotlight 2 · Модуль 1", "Spotlight 4 · Модуль 1"], "town": ["Spotlight 2 · Модуль 1", "Spotlight 4 · Модуль 1"], "mouse": ["Spotlight 2 · Модуль 1", "Spotlight 3 · Модуль 5"], "birthday": ["Spotlight 2 · Модуль 2", "Spotlight 4 · Модуль 5"], "candle": ["Spotlight 2 · Модуль 2", "Spotlight 4 · Модуль 5"], "party": ["Spotlight 2 · Модуль 2"], "happy": ["Spotlight 2 · Модуль 2", "Spotlight 4 · Модуль 7"], "sad": ["Spotlight 2 · Модуль 2", "Spotlight 4 · Модуль 5", "Spotlight 4 · Модуль 7"], "apple": ["Spotlight 2 · Модуль 2"], "banana": ["Spotlight 2 · Модуль 2"], "sandwich": ["Spotlight 2 · Модуль 2"], "chocolate": ["Spotlight 2 · Модуль 2"], "yummy": ["Spotlight 2 · Модуль 2"], "cake": ["Spotlight 2 · Модуль 2"], "biscuit": ["Spotlight 2 · Модуль 2"], "ice cream": ["Spotlight 2 · Модуль 2"], "pizza": ["Spotlight 2 · Модуль 2"], "milk": ["Spotlight 2 · Модуль 2"], "orange juice": ["Spotlight 2 · Модуль 2"], "fish and chips": ["Spotlight 2 · Модуль 2"], "dish": ["Spotlight 2 · Модуль 2", "Spotlight 3 · Модуль 6"], "pie": ["Spotlight 2 · Модуль 2"], "bread": ["Spotlight 2 · Модуль 2"], "animal": ["Spotlight 2 · Модуль 3"], "fish": ["Spotlight 2 · Модуль 3"], "frog": ["Spotlight 2 · Модуль 3"], "bird": ["Spotlight 2 · Модуль 3"], "horse": ["Spotlight 2 · Модуль 3"], "swim": ["Spotlight 2 · Модуль 3"], "jump": ["Spotlight 2 · Модуль 3"], "sing": ["Spotlight 2 · Модуль 3"], "run": ["Spotlight 2 · Модуль 3"], "dance": ["Spotlight 2 · Модуль 3"], "climb": ["Spotlight 2 · Модуль 3"], "fly": ["Spotlight 2 · Модуль 3"], "clown": ["Spotlight 2 · Модуль 3"], "circus": ["Spotlight 2 · Модуль 3"], "magician": ["Spotlight 2 · Модуль 3"], "swing": ["Spotlight 2 · Модуль 3"], "funny": ["Spotlight 2 · Модуль 3", "Spotlight 4 · Модуль 1"], "pet": ["Spotlight 2 · Модуль 3"], "clever": ["Spotlight 2 · Модуль 3", "Spotlight 4 · Модуль 7"], "toy": ["Spotlight 2 · Модуль 4"], "teddy bear": ["Spotlight 2 · Модуль 4"], "toy soldier": ["Spotlight 2 · Модуль 4"], "ballerina": ["Spotlight 2 · Модуль 4"], "pink": ["Spotlight 2 · Модуль 4"], "shelf": ["Spotlight 2 · Модуль 4", "Spotlight 3 · Модуль 4", "Spotlight 3 · Модуль 6"], "on": ["Spotlight 2 · Модуль 4", "Spotlight 3 · Модуль 6"], "under": ["Spotlight 2 · Модуль 4", "Spotlight 3 · Модуль 6"], "in": ["Spotlight 2 · Модуль 4", "Spotlight 3 · Модуль 6"], "toy box": ["Spotlight 2 · Модуль 4"], "doll": ["Spotlight 2 · Модуль 4", "Spotlight 3 · Модуль 4"], "dark hair": ["Spotlight 2 · Модуль 4", "Spotlight 4 · Модуль 1"], "nose": ["Spotlight 2 · Модуль 4"], "eye": ["Spotlight 2 · Модуль 4"], "mouth": ["Spotlight 2 · Модуль 4"], "ear": ["Spotlight 2 · Модуль 4"], "fair hair": ["Spotlight 2 · Модуль 4", "Spotlight 4 · Модуль 1"], "puppet": ["Spotlight 2 · Модуль 4"], "big": ["Spotlight 2 · Модуль 4"], "small": ["Spotlight 2 · Модуль 4"], "jacket": ["Spotlight 2 · Модуль 5"], "coat": ["Spotlight 2 · Модуль 5"], "shorts": ["Spotlight 2 · Модуль 5"], "hat": ["Spotlight 2 · Модуль 5"], "put on": ["Spotlight 2 · Модуль 5"], "take off": ["Spotlight 2 · Модуль 5"], "holiday": ["Spotlight 2 · Модуль 5"], "socks": ["Spotlight 2 · Модуль 5"], "jeans": ["Spotlight 2 · Модуль 5"], "T-shirt": ["Spotlight 2 · Модуль 5"], "shoes": ["Spotlight 2 · Модуль 5"], "skirt": ["Spotlight 2 · Модуль 5"], "island": ["Spotlight 2 · Модуль 5"], "magic": ["Spotlight 2 · Модуль 5"], "summer": ["Spotlight 2 · Модуль 5"], "autumn": ["Spotlight 2 · Модуль 5"], "winter": ["Spotlight 2 · Модуль 5"], "spring": ["Spotlight 2 · Модуль 5"], "sun": ["Spotlight 2 · Модуль 5"], "beach": ["Spotlight 2 · Модуль 5"], "warm": ["Spotlight 2 · Модуль 5", "Spotlight 4 · Модуль 8"], "English": ["Spotlight 3 · Модуль 1"], "maths": ["Spotlight 3 · Модуль 1"], "history": ["Spotlight 3 · Модуль 1"], "geography": ["Spotlight 3 · Модуль 1"], "PE": ["Spotlight 3 · Модуль 1"], "music": ["Spotlight 3 · Модуль 1"], "year": ["Spotlight 3 · Модуль 1"], "favourite": ["Spotlight 3 · Модуль 1"], "triangle": ["Spotlight 3 · Модуль 1"], "circle": ["Spotlight 3 · Модуль 1"], "square": ["Spotlight 3 · Модуль 1"], "library": ["Spotlight 3 · Модуль 1"], "school uniform": ["Spotlight 3 · Модуль 1"], "break": ["Spotlight 3 · Модуль 1"], "wear": ["Spotlight 3 · Модуль 1"], "family tree": ["Spotlight 3 · Модуль 2"], "big brother": ["Spotlight 3 · Модуль 2"], "little sister": ["Spotlight 3 · Модуль 2"], "grandpa": ["Spotlight 3 · Модуль 2"], "grandma": ["Spotlight 3 · Модуль 2"], "mother": ["Spotlight 3 · Модуль 2"], "grandmother": ["Spotlight 3 · Модуль 2"], "father": ["Spotlight 3 · Модуль 2"], "grandfather": ["Spotlight 3 · Модуль 2"], "family": ["Spotlight 3 · Модуль 2"], "jelly": ["Spotlight 3 · Модуль 3"], "vegetables": ["Spotlight 3 · Модуль 3", "Spotlight 4 · Модуль 3"], "water": ["Spotlight 3 · Модуль 3"], "lemonade": ["Spotlight 3 · Модуль 3"], "cheese": ["Spotlight 3 · Модуль 3"], "egg": ["Spotlight 3 · Модуль 3"], "chicken": ["Spotlight 3 · Модуль 3"], "lunch box": ["Spotlight 3 · Модуль 3"], "menu": ["Spotlight 3 · Модуль 3"], "potato": ["Spotlight 3 · Модуль 3"], "pasta": ["Spotlight 3 · Модуль 3"], "carrot": ["Spotlight 3 · Модуль 3"], "sausage": ["Spotlight 3 · Модуль 3"], "rice": ["Spotlight 3 · Модуль 3"], "popcorn": ["Spotlight 3 · Модуль 3"], "shopping list": ["Spotlight 3 · Модуль 3"], "fruit": ["Spotlight 3 · Модуль 3", "Spotlight 4 · Модуль 3"], "drink": ["Spotlight 3 · Модуль 3"], "eat": ["Spotlight 3 · Модуль 3"], "musical box": ["Spotlight 3 · Модуль 4"], "tea set": ["Spotlight 3 · Модуль 4"], "elephant": ["Spotlight 3 · Модуль 4"], "rocking horse": ["Spotlight 3 · Модуль 4"], "aeroplane": ["Spotlight 3 · Модуль 4"], "train": ["Spotlight 3 · Модуль 4"], "ball": ["Spotlight 3 · Модуль 4"], "computer": ["Spotlight 3 · Модуль 4"], "TV": ["Spotlight 3 · Модуль 4"], "armchair": ["Spotlight 3 · Модуль 4"], "desk": ["Spotlight 3 · Модуль 4"], "playroom": ["Spotlight 3 · Модуль 4"], "lamp": ["Spotlight 3 · Модуль 4"], "fairy tale": ["Spotlight 3 · Модуль 4"], "head": ["Spotlight 3 · Модуль 5"], "leg": ["Spotlight 3 · Модуль 5"], "body": ["Spotlight 3 · Модуль 5"], "tail": ["Spotlight 3 · Модуль 5"], "thin": ["Spotlight 3 · Модуль 5"], "fat": ["Spotlight 3 · Модуль 5"], "short": ["Spotlight 3 · Модуль 5", "Spotlight 4 · Модуль 1"], "long": ["Spotlight 3 · Модуль 5"], "cow": ["Spotlight 3 · Модуль 5"], "sheep": ["Spotlight 3 · Модуль 5"], "man": ["Spotlight 3 · Модуль 5"], "men": ["Spotlight 3 · Модуль 5"], "woman": ["Spotlight 3 · Модуль 5"], "women": ["Spotlight 3 · Модуль 5"], "tooth": ["Spotlight 3 · Модуль 5"], "teeth": ["Spotlight 3 · Модуль 5"], "foot": ["Spotlight 3 · Модуль 5"], "feet": ["Spotlight 3 · Модуль 5"], "mice": ["Spotlight 3 · Модуль 5"], "child": ["Spotlight 3 · Модуль 5"], "children": ["Spotlight 3 · Модуль 5"], "crawl": ["Spotlight 3 · Модуль 5"], "spider": ["Spotlight 3 · Модуль 5"], "rabbit": ["Spotlight 3 · Модуль 5"], "seahorse": ["Spotlight 3 · Модуль 5"], "tortoise": ["Spotlight 3 · Модуль 5", "Spotlight 4 · Модуль 6"], "parrot": ["Spotlight 3 · Модуль 5"], "next to": ["Spotlight 3 · Модуль 6"], "in front of": ["Spotlight 3 · Модуль 6"], "behind": ["Spotlight 3 · Модуль 6"], "cupboard": ["Spotlight 3 · Модуль 6"], "mirror": ["Spotlight 3 · Модуль 6"], "fridge": ["Spotlight 3 · Модуль 6"], "sofa": ["Spotlight 3 · Модуль 6"], "cooker": ["Spotlight 3 · Модуль 6"], "glass": ["Spotlight 3 · Модуль 6"], "drive a car": ["Spotlight 3 · Модуль 7"], "make a sandcastle": ["Spotlight 3 · Модуль 7"], "watch TV": ["Spotlight 3 · Модуль 7"], "paint a picture": ["Spotlight 3 · Модуль 7"], "play the piano": ["Spotlight 3 · Модуль 7"], "play soccer": ["Spotlight 3 · Модуль 7"], "play basketball": ["Spotlight 3 · Модуль 7"], "fly a kite": ["Spotlight 3 · Модуль 7"], "sleep": ["Spotlight 3 · Модуль 7"], "bell": ["Spotlight 3 · Модуль 7"], "picnic": ["Spotlight 3 · Модуль 7", "Spotlight 4 · Модуль 4"], "shout": ["Spotlight 3 · Модуль 7", "Spotlight 4 · Модуль 6"], "finish": ["Spotlight 3 · Модуль 7"], "runner": ["Spotlight 3 · Модуль 7"], "Monday": ["Spotlight 3 · Модуль 8"], "Tuesday": ["Spotlight 3 · Модуль 8"], "Wednesday": ["Spotlight 3 · Модуль 8"], "Thursday": ["Spotlight 3 · Модуль 8"], "Friday": ["Spotlight 3 · Модуль 8"], "Saturday": ["Spotlight 3 · Модуль 8"], "Sunday": ["Spotlight 3 · Модуль 8"], "quiz": ["Spotlight 3 · Модуль 8"], "cartoon": ["Spotlight 3 · Модуль 8"], "clock": ["Spotlight 3 · Модуль 8"], "join": ["Spotlight 3 · Модуль 8"], "in the morning": ["Spotlight 3 · Модуль 8"], "in the afternoon": ["Spotlight 3 · Модуль 8"], "in the evening": ["Spotlight 3 · Модуль 8"], "at night": ["Spotlight 3 · Модуль 8"], "have breakfast": ["Spotlight 3 · Модуль 8"], "have lunch": ["Spotlight 3 · Модуль 8"], "midnight": ["Spotlight 3 · Модуль 8"], "noon": ["Spotlight 3 · Модуль 8"], "tall": ["Spotlight 4 · Модуль 1"], "slim": ["Spotlight 4 · Модуль 1"], "kind": ["Spotlight 4 · Модуль 1"], "friendly": ["Spotlight 4 · Модуль 1"], "uncle": ["Spotlight 4 · Модуль 1"], "aunt": ["Spotlight 4 · Модуль 1"], "cousin": ["Spotlight 4 · Модуль 1"], "vet": ["Spotlight 4 · Модуль 1"], "watch": ["Spotlight 4 · Модуль 1"], "hairbrush": ["Spotlight 4 · Модуль 1"], "roller blades": ["Spotlight 4 · Модуль 1"], "gloves": ["Spotlight 4 · Модуль 1"], "key": ["Spotlight 4 · Модуль 1"], "mobile phone": ["Spotlight 4 · Модуль 1"], "camera": ["Spotlight 4 · Модуль 1"], "guitar": ["Spotlight 4 · Модуль 1"], "skating": ["Spotlight 4 · Модуль 1"], "skiing": ["Spotlight 4 · Модуль 1"], "sailing": ["Spotlight 4 · Модуль 1"], "surfing": ["Spotlight 4 · Модуль 1"], "diving": ["Spotlight 4 · Модуль 1"], "plum": ["Spotlight 4 · Модуль 1"], "best friend": ["Spotlight 4 · Модуль 1"], "sixty": ["Spotlight 4 · Модуль 1"], "seventy": ["Spotlight 4 · Модуль 1"], "eighty": ["Spotlight 4 · Модуль 1"], "ninety": ["Spotlight 4 · Модуль 1"], "a hundred": ["Spotlight 4 · Модуль 1"], "golden": ["Spotlight 4 · Модуль 1"], "wood": ["Spotlight 4 · Модуль 1"], "museum": ["Spotlight 4 · Модуль 1", "Spotlight 4 · Модуль 7"], "street": ["Spotlight 4 · Модуль 1"], "station": ["Spotlight 4 · Модуль 2"], "garage": ["Spotlight 4 · Модуль 2"], "cafe": ["Spotlight 4 · Модуль 2"], "theatre": ["Spotlight 4 · Модуль 2"], "baker's": ["Spotlight 4 · Модуль 2"], "hospital": ["Spotlight 4 · Модуль 2"], "car park": ["Spotlight 4 · Модуль 2"], "baker": ["Spotlight 4 · Модуль 2"], "mechanic": ["Spotlight 4 · Модуль 2"], "postman": ["Spotlight 4 · Модуль 2"], "post office": ["Spotlight 4 · Модуль 2"], "waiter": ["Spotlight 4 · Модуль 2"], "nurse": ["Spotlight 4 · Модуль 2"], "clean your room": ["Spotlight 4 · Модуль 2"], "play sports": ["Spotlight 4 · Модуль 2"], "go shopping": ["Spotlight 4 · Модуль 2"], "wash the dishes": ["Spotlight 4 · Модуль 2"], "always": ["Spotlight 4 · Модуль 2"], "usually": ["Spotlight 4 · Модуль 2"], "sometimes": ["Spotlight 4 · Модуль 2"], "never": ["Spotlight 4 · Модуль 2"], "sports centre": ["Spotlight 4 · Модуль 2"], "volleyball": ["Spotlight 4 · Модуль 2"], "badminton": ["Spotlight 4 · Модуль 2"], "table tennis": ["Spotlight 4 · Модуль 2"], "baseball": ["Spotlight 4 · Модуль 2"], "hockey": ["Spotlight 4 · Модуль 2"], "polite": ["Spotlight 4 · Модуль 2"], "police officer": ["Spotlight 4 · Модуль 2"], "doctor": ["Spotlight 4 · Модуль 2"], "postcard": ["Spotlight 4 · Модуль 2"], "week": ["Spotlight 4 · Модуль 2"], "month": ["Spotlight 4 · Модуль 2"], "porridge": ["Spotlight 4 · Модуль 2"], "canteen": ["Spotlight 4 · Модуль 2"], "tasty": ["Spotlight 4 · Модуль 3"], "treat": ["Spotlight 4 · Модуль 3"], "lemon": ["Spotlight 4 · Модуль 3"], "beans": ["Spotlight 4 · Модуль 3"], "mango": ["Spotlight 4 · Модуль 3"], "butter": ["Spotlight 4 · Модуль 3"], "coconut": ["Spotlight 4 · Модуль 3"], "flour": ["Spotlight 4 · Модуль 3"], "pineapple": ["Spotlight 4 · Модуль 3"], "olive oil": ["Spotlight 4 · Модуль 3"], "sugar": ["Spotlight 4 · Модуль 3"], "salt": ["Spotlight 4 · Модуль 3"], "pepper": ["Spotlight 4 · Модуль 3"], "tomato": ["Spotlight 4 · Модуль 3"], "need": ["Spotlight 4 · Модуль 3"], "half": ["Spotlight 4 · Модуль 3"], "cup": ["Spotlight 4 · Модуль 3"], "put": ["Spotlight 4 · Модуль 3"], "packet": ["Spotlight 4 · Модуль 3"], "bar": ["Spotlight 4 · Модуль 3"], "kilo": ["Spotlight 4 · Модуль 3"], "loaf": ["Spotlight 4 · Модуль 3"], "jar": ["Spotlight 4 · Модуль 3"], "carton": ["Spotlight 4 · Модуль 3"], "bottle": ["Spotlight 4 · Модуль 3"], "tin": ["Spotlight 4 · Модуль 3"], "meat": ["Spotlight 4 · Модуль 3"], "hungry": ["Spotlight 4 · Модуль 3", "Spotlight 4 · Модуль 5"], "hate": ["Spotlight 4 · Модуль 3"], "pudding": ["Spotlight 4 · Модуль 3"], "dessert": ["Spotlight 4 · Модуль 3"], "evening": ["Spotlight 4 · Модуль 3"], "giraffe": ["Spotlight 4 · Модуль 4"], "monkey": ["Spotlight 4 · Модуль 4"], "dolphin": ["Spotlight 4 · Модуль 4"], "seal": ["Spotlight 4 · Модуль 4"], "alligator": ["Spotlight 4 · Модуль 4"], "lizard": ["Spotlight 4 · Модуль 4"], "whale": ["Spotlight 4 · Модуль 4"], "hippo": ["Spotlight 4 · Модуль 4"], "lazy": ["Spotlight 4 · Модуль 4"], "crocodile": ["Spotlight 4 · Модуль 4"], "lunchtime": ["Spotlight 4 · Модуль 4"], "clap": ["Spotlight 4 · Модуль 4"], "feed": ["Spotlight 4 · Модуль 4"], "koala": ["Spotlight 4 · Модуль 4"], "kangaroo": ["Spotlight 4 · Модуль 4"], "emu": ["Spotlight 4 · Модуль 4"], "forest": ["Spotlight 4 · Модуль 4"], "river": ["Spotlight 4 · Модуль 4"], "first": ["Spotlight 4 · Модуль 5"], "second": ["Spotlight 4 · Модуль 5"], "third": ["Spotlight 4 · Модуль 5"], "fourth": ["Spotlight 4 · Модуль 5"], "fifth": ["Spotlight 4 · Модуль 5"], "eleventh": ["Spotlight 4 · Модуль 5"], "twelfth": ["Spotlight 4 · Модуль 5"], "thirteenth": ["Spotlight 4 · Модуль 5"], "fourteenth": ["Spotlight 4 · Модуль 5"], "fifteenth": ["Spotlight 4 · Модуль 5"], "sixteenth": ["Spotlight 4 · Модуль 5"], "nineteenth": ["Spotlight 4 · Модуль 5"], "twentieth": ["Spotlight 4 · Модуль 5"], "know": ["Spotlight 4 · Модуль 5"], "yesterday": ["Spotlight 4 · Модуль 5"], "ago": ["Spotlight 4 · Модуль 5"], "last": ["Spotlight 4 · Модуль 5"], "bored": ["Spotlight 4 · Модуль 5"], "angry": ["Spotlight 4 · Модуль 5"], "scared": ["Spotlight 4 · Модуль 5", "Spotlight 4 · Модуль 7"], "tired": ["Spotlight 4 · Модуль 5"], "interested": ["Spotlight 4 · Модуль 5"], "present": ["Spotlight 4 · Модуль 5"], "card": ["Spotlight 4 · Модуль 5"], "birthday party": ["Spotlight 4 · Модуль 5"], "wish": ["Spotlight 4 · Модуль 5"], "competition": ["Spotlight 4 · Модуль 5"], "fireworks": ["Spotlight 4 · Модуль 5", "Spotlight 4 · Модуль 7"], "fast": ["Spotlight 4 · Модуль 6"], "hare": ["Spotlight 4 · Модуль 6"], "slow": ["Spotlight 4 · Модуль 6"], "laugh at": ["Spotlight 4 · Модуль 6"], "tired of": ["Spotlight 4 · Модуль 6"], "race": ["Spotlight 4 · Модуль 6"], "bridge": ["Spotlight 4 · Модуль 6"], "catch": ["Spotlight 4 · Модуль 6"], "study": ["Spotlight 4 · Модуль 6"], "bark": ["Spotlight 4 · Модуль 6"], "busy": ["Spotlight 4 · Модуль 6"], "saxophone": ["Spotlight 4 · Модуль 6"], "moon": ["Spotlight 4 · Модуль 6"], "lamb": ["Spotlight 4 · Модуль 6"], "follow": ["Spotlight 4 · Модуль 6"], "daughter": ["Spotlight 4 · Модуль 6"], "son": ["Spotlight 4 · Модуль 6"], "dinosaur": ["Spotlight 4 · Модуль 7"], "concert": ["Spotlight 4 · Модуль 7"], "unfair": ["Spotlight 4 · Модуль 7"], "ride": ["Spotlight 4 · Модуль 7"], "pretty": ["Spotlight 4 · Модуль 7"], "shy": ["Spotlight 4 · Модуль 7"], "strong": ["Spotlight 4 · Модуль 7"], "loud": ["Spotlight 4 · Модуль 7"], "celebrate": ["Spotlight 4 · Модуль 7"], "check": ["Spotlight 4 · Модуль 7"], "young": ["Spotlight 4 · Модуль 7"], "pancake": ["Spotlight 4 · Модуль 7"], "Greece": ["Spotlight 4 · Модуль 8"], "Italy": ["Spotlight 4 · Модуль 8"], "Portugal": ["Spotlight 4 · Модуль 8"], "Russia": ["Spotlight 4 · Модуль 8"], "Mexico": ["Spotlight 4 · Модуль 8"], "Poland": ["Spotlight 4 · Модуль 8"], "Spain": ["Spotlight 4 · Модуль 8"], "Turkey": ["Spotlight 4 · Модуль 8"], "go camping": ["Spotlight 4 · Модуль 8"], "who": ["Spotlight 4 · Модуль 8"], "what": ["Spotlight 4 · Модуль 8"], "where": ["Spotlight 4 · Модуль 8"], "when": ["Spotlight 4 · Модуль 8"], "why": ["Spotlight 4 · Модуль 8"], "how": ["Spotlight 4 · Модуль 8"], "mistake": ["Spotlight 4 · Модуль 8"], "relax": ["Spotlight 4 · Модуль 8"], "rest": ["Spotlight 4 · Модуль 8"], "travel": ["Spotlight 4 · Модуль 8"], "diary": ["Spotlight 4 · Модуль 8"], "camping": ["Spotlight 4 · Модуль 8"], "mountain": ["Spotlight 4 · Модуль 8"], "tent": ["Spotlight 4 · Модуль 8"], "cool": ["Spotlight 4 · Модуль 8"], "windy": ["Spotlight 4 · Модуль 8"], "lake": ["Spotlight 4 · Модуль 8"], "cold": ["Spotlight 4 · Модуль 8"], "seaside": ["Spotlight 4 · Модуль 8"]}, context={"square": "the town square — городская площадь", "change": "Keep the change. — Оставьте сдачу себе.", "match": "a football match — футбольный матч", "watch": "watch a film — смотреть фильм", "right": "You are right. — Ты прав.", "light": "Turn on the light. — Включи свет.", "chicken": "a chicken — курица, some chicken — курятина", "brush": "a paintbrush — кисть для рисования", "capital": "a capital letter — заглавная буква", "clean": "clean hands — чистые руки", "full": "I am full. — Я сыт.", "leave": "Leave it here. — Оставь это здесь.", "orange": "an orange bag — оранжевая сумка", "how much": "How much is it? — Сколько это стоит?", "the UK": "the United Kingdom — Соединённое Королевство", "begin": "Начинать можно также перевести как start.", "start": "Начинать можно также перевести как begin."}, examples={"Turkey": "We fly to Turkey.", "ago": "Two days ago.", "alligator": "An alligator swims in the river.", "baker's": "We buy bread at the baker's.", "big brother": "My big brother is ten.", "birthday party": "Come to my birthday party!", "camping": "I love camping.", "canteen": "We eat in the school canteen.", "car park": "Our car is in the car park.", "card": "A birthday card for Dad.", "check": "Check your answer.", "clean your room": "Please clean your room.", "cooker": "The pot is on the cooker.", "dark hair": "She has dark hair.", "dessert": "We have fruit for dessert.", "diary": "I write in my diary.", "dish": "This is my favourite dish.", "diving": "I like diving.", "drive a car": "Can she drive a car?", "emu": "An emu is a big bird.", "fair hair": "He has fair hair.", "family tree": "Draw your family tree.", "fifteenth": "Today is the fifteenth of May.", "fly a kite": "Let's fly a kite!", "follow": "Follow me!", "fourteenth": "The fourteenth of June.", "go camping": "We go camping in July.", "in the afternoon": "We play in the afternoon.", "interested": "I am interested in music.", "laugh at": "Don't laugh at me.", "little sister": "My little sister is six.", "magic": "It's magic!", "make a sandcastle": "Let's make a sandcastle.", "musical box": "Open the musical box.", "nineteenth": "The nineteenth of March.", "noon": "See you at noon.", "olive oil": "Put olive oil on the salad.", "paint a picture": "Let's paint a picture.", "play basketball": "We play basketball at school.", "play soccer": "I play soccer on Fridays.", "play sports": "Do you play sports?", "pudding": "I like rice pudding.", "puppet": "The puppet can talk!", "relax": "Sit down and relax.", "rocking horse": "My rocking horse is brown.", "roller blades": "Put on your roller blades.", "runner": "The runner is fast.", "sailing": "We go sailing in summer.", "saxophone": "She plays the saxophone.", "shopping list": "Milk is on my shopping list.", "sixteenth": "The sixteenth of July.", "tea set": "This is my tea set.", "thirteenth": "The thirteenth of April.", "tired of": "I'm tired of waiting.", "tree house": "Our tree house is high up.", "twentieth": "The twentieth of August.", "unfair": "That's unfair!", "vegetables": "I like fresh vegetables.", "wash the dishes": "I wash the dishes after dinner.", "price": "What's the price?", "money": "My money is in my bag.", "size": "What size do you need?", "cash": "Can I pay in cash?", "try on": "Can I try on this coat?", "how much is it": "How much is it?", "pound": "It costs one pound.", "chores": "We share the chores.", "set the table": "Let's set the table.", "water the plants": "I water the plants every day.", "take out the rubbish": "Please take out the rubbish.", "palace": "The king lives in a palace.", "Big Ben": "Big Ben is in London.", "Red Square": "Red Square is in Moscow.", "the Kremlin": "I can see the Kremlin.", "landmark": "It's a famous landmark.", "hero": "Who is your hero?", "character": "My favourite character is a fox.", "king": "The king wears a crown.", "prince": "The prince rides a horse.", "princess": "The princess has a pet.", "dragon": "My dragon can fly.", "knight": "The knight has a shield.", "castle": "We visit an old castle.", "crown": "The crown is gold.", "bin": "Put it in the bin."}
 Object.assign(corrections,{
  drive:'водить машину (одно слово)', 'drive a car':'водить машину (три слова)',
  'play football':'играть в футбол (брит.)', 'play soccer':'играть в футбол (амер.)',
  'half past':'половина следующего часа', 'a cold':'простуда', 'come':'приходить',
  'trousers':'брюки', 'whose':'чей, чья, чьи', 'who':'кто', 'it':'оно, это',
  'could':'мог, умел', 'daughter':'дочь', 'a':'неопределённый артикль перед согласным звуком',
  'an':'неопределённый артикль перед гласным звуком','goat':'коза, козёл',
  'old':'старый, пожилой','mouse':'мышь, мышка','chicken':'курица, куриное мясо',
  'the UK':'Соединённое Королевство (сокращённо)','board':'доска в классе',
  'morning':'утро','its':'его или её (о животном или предмете)','tired of':'уставший от',
  'cool':'прохладный, классный','minute':'минута','tooth':'зуб',
  'how much is it':'сколько это стоит','pupil':'ученик, ученица','cheap':'дешёвый','baby':'малыш',
  'was':'был, была, было','were':'были (также после you)','give':'давать','be':'быть',
  'IT':'информатика (две буквы)','new':'новый','stomach':'живот, желудок',
  'paint':'краска','climb':'взбираться','left':'левый, налево','right':'правый, направо',
  'English':'английский язык','Russian':'русский язык','the USA':'США (с артиклем)',
  'teacher':'учитель, учительница','cat':'кот, кошка'
 })
 for(const w of words){
 w.ru=corrections[w.en]||w.ru
 w.books=[...new Set([w.book,...(tags[w.en]||[])].filter(Boolean))]
 w.context=context[w.en];w.sample=examples[w.en]
 }
 return words
}
function mix(a){a=a.slice();for(let j=a.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}return a}
function order(group,previous){
 const a=mix(group)
 if(a.length>1&&a[0]===previous)a.push(a.shift())
 return a
}
function batch(s){
 const previous=s.group||[]
 const right=previous.filter(id=>s.events.find(e=>e.id===id&&e.d===0)?.ok).length
 const rate=previous.length?right/previous.length:0
 const target=!previous.length?5:rate<.7?3:rate===1?7:5
 // Avoid leaving a single word for the final round.
 const count=s.left.length>target&&s.left.length-target<3?Math.max(3,s.left.length-3):target
 const group=s.left.splice(0,count)
 s.group=group;s.round=(s.round||0)+1
 const recall=order(group,group[group.length-1]),recognition=order(group,recall[recall.length-1])
 s.queue.push(...group.map(id=>({id,d:2})),...recall.map(id=>({id,d:0})),...recognition.map(id=>({id,d:1})))
}
function legacyAct(s,ok,ms,hint=false,now=day()){
 const {id,d}=s.queue.shift(),k=id+':'+d
 const pass=ok&&!hint
 s.events.push({id,d,ms,ok:pass,hint,day:now})
 if(d!==2){
  s.tries[k]=(s.tries[k]||0)+1
  s.hits[k]=pass?(s.hits[k]||0)+1:0
  const goal=d===0&&!s.review&&(s.edition!==23||s.tries[k]>1)?2:1
  if(s.tries[k]<4&&s.hits[k]<goal){
   let gap=Math.min(s.queue.length,pass?7:3)
   while(gap<s.queue.length&&(s.queue[gap]?.id===id||s.queue[gap-1]?.id===id))gap++
   s.queue.splice(gap,0,{id,d})
  }
 }
 if(!s.review&&s.left.length&&!s.queue.length)batch(s)
 // Prefer intervening words over immediate echoes when a retry is due.
 if(s.queue[0]?.id===id&&s.queue[0].d!==2){
  const i=s.queue.findIndex(x=>x.id!==id&&x.d!==2)
  if(i>0)s.queue.unshift(s.queue.splice(i,1)[0])
 }
}

// Keys belong to the built-in dictionary, never to the saved child profile.
// A manual set keeps every requested word, including words with the same cue.
const cueKey=w=>w.cue?.trim().toLowerCase()||''
let cueIndex=[]
function indexCues(words){cueIndex=words.map(cueKey)}
function clashes(id,prev){return !!cueIndex[id]&&cueIndex[id]===cueIndex[prev]}
function separateCues(ids){
 const out=ids.slice()
 for(let i=1;i<out.length;i++){
  if(!clashes(out[i],out[i-1]))continue
  const j=out.findIndex((v,k)=>k>i&&!clashes(v,out[i-1]))
  if(j>0)out.splice(i,0,out.splice(j,1)[0])
 }
 return out
}
function nextIndex(pool,tail){
 const prev=last(tail)
 let j=pool.findIndex(id=>!tail.includes(id)&&!clashes(id,prev))
 if(j<0)j=pool.findIndex(id=>!tail.includes(id))
 if(j<0)j=pool.findIndex(id=>id!==prev)
 return Math.max(0,j)
}
// Saved lessons from earlier releases still use legacyAct and their existing queue.
// New lessons always reach an independent mixed final, including on perfect runs.
const last=a=>a[a.length-1]
function begin(ids,review=false,cards=null,t=day()){
 if(!ids.length||ids.length>100||new Set(ids).size!==ids.length)throw Error('Invalid lesson')
 const s={ids:ids.slice(),left:review?[]:separateCues(ids),queue:[],hits:{},tries:{},review,
          events:[],edition:40,round:0,extra:0,started:t,phase:review?'review':'learn'}
 if(review){
  const active=d=>ids.filter(id=>!cards?.[id]?.tracks||cards[id].tracks[d].due<=t)
  s.active=[active(0),active(1)]
  series(s,s.active[0],0,1)
  series(s,s.active[1],1,1)
  s.total=s.queue.length
 }else{
  s.total=7*ids.length
  introduce(s)
 }
 return s
}
// Random order within a direction. Prefer two other words at each boundary.
// If only one item is left the UI inserts a short unrelated task before a repeat.
function series(s,ids,d,pass){
 const pool=mix(ids)
 const tail=s.events.slice(-2).concat(s.queue.slice(-2)).slice(-2).map(x=>x.id)
 while(pool.length){
  const id=pool.splice(nextIndex(pool,tail),1)[0]
  s.queue.push({id,d,pass,...(id===last(tail)?{gap:true}:{})})
  tail.push(id);if(tail.length>2)tail.shift()
 }
}
function pair(s,ids,pass){
 series(s,ids,0,pass)
 series(s,ids,1,pass)
}
function introduce(s){
 const prev=s.group||[]
 const right=s.events.filter(e=>e.pass===1&&e.d===0&&prev.includes(e.id)&&e.ok).length
 const n=prev.length, target=!n?5:right===n?7:right/n<.7?3:5
 const left=s.left.length
 const count=left>target&&left-target<3?(left<6?left:left-3):target
 s.group=s.left.splice(0,count)
 s.round++
 s.queue.push(...s.group.map(id=>({id,d:2,pass:0})))
 pair(s,s.group,1)
 // Group A comes back after the first checks for B. Flush the last group too.
 if(prev.length)pair(s,prev,2)
 if(!s.left.length)pair(s,s.group,2)
}
function finishSelection(s){
 // Finish the introduced selection through the real final, never fake a result.
 if(s.edition!==40||s.phase!=='learn'||!s.left.length||
    s.queue.some(q=>q.d===2))return []
 const rest=s.left.splice(0)
 s.ids=s.ids.filter(id=>!rest.includes(id))
 s.total=7*s.ids.length
 pair(s,s.group,2)
 return rest
}
// A card can be exchanged only before its first study event. It has no answers
// yet, so the replacement inherits exactly the same six required questions.
function exchange(s,id){
 const current=s.queue[0]
 if(!s.daily||s.review||current?.d!==2||s.ids.includes(id))return false
 const old=current.id
 if(id!=null){
  s.ids[s.ids.indexOf(old)]=id
  s.group[s.group.indexOf(old)]=id
  for(const q of s.queue)if(q.id===old)q.id=id
 }else{
  // End of the course. Removing a card can leave a one-word exercise.
  s.ids=s.ids.filter(i=>i!==old)
  s.group=s.group.filter(i=>i!==old)
  s.queue=s.queue.filter(q=>q.id!==old)
  s.total=7*s.ids.length
  let prev=last(s.events)?.id
  for(const q of s.queue){
   if(q.id===prev)q.gap=true
   prev=q.id
  }
  if(s.ids.length&&!s.queue.length)nextPhase(s)
 }
 return true
}
function wrong(s,pass){
 const seen=new Set()
 return s.events.filter(e=>e.pass===pass&&e.d!==2&&!e.ok&&!seen.has(e.id)&&seen.add(e.id)).map(e=>e.id)
}
function nextPhase(s){
 if(s.phase==='learn'){
  if(s.left.length)return introduce(s)
  s.phase='final'
  return pair(s,s.ids,3)
 }
 const prev=(s.review?1:3)+s.extra
 const hard=wrong(s,prev)
 if(!hard.length||s.extra>=3){
  s.remaining=hard
  s.phase='done'
  return
 }
 s.extra++
 s.phase='repair'
 // On scheduled reviews do not drill a direction before its own due date.
 // When there are too few difficult words, use short intervening questions.
 const before=s.events.slice(-2).map(e=>e.id)
 const suitable=s.review?[...new Set(s.active.flat())]:s.ids
 for(const d of [0,1]){
  const pool=mix(s.review?hard.filter(id=>s.events.some(e=>e.id===id&&e.d===d&&e.pass===prev&&!e.ok)):hard)
  while(pool.length){
   const id=pool.splice(nextIndex(pool,before),1)[0]
   const span=Math.min(2,suitable.length-1)
   while(span>0&&before.slice(-span).includes(id)){
    const filler=suitable.find(x=>x!==id&&!before.slice(-span).includes(x))
    if(filler===undefined)break
    const direction=s.review&&!s.active[0].includes(filler)?1:0
    s.queue.push({id:filler,d:direction,pass:-1,bridge:true,block:s.extra})
    before.push(filler);if(before.length>2)before.shift()
   }
   s.queue.push({id,d,pass:prev+1,...(last(before)===id?{gap:true}:{})})
   before.push(id);if(before.length>2)before.shift()
  }
 }
}
function act(s,ok,ms,hint=false,now=day()){
 if(s.edition!==40)return legacyAct(s,ok,ms,hint,now)
 const q=s.queue.shift()
 const {id,d,pass}=q
 const success=!!ok&&!hint
 s.events.push({id,d,pass,day:now,ms,ok:success,hint,...(q.bridge?{bridge:true,block:q.block}:{})})
 if(d!==2&&!q.bridge){
  const key=id+':'+d
  s.tries[key]=(s.tries[key]||0)+1
  s.hits[key]=success?(s.hits[key]||0)+1:0
 }
 if(!s.queue.length)nextPhase(s)
}
function measured(s,id,d){
 return s.events.find(e=>e.id===id&&e.d===d&&(s.edition!==40||e.pass===(s.review?1:3)))
}

// Related translations should never compete in the same multiple choice question.
// Keep synonyms and interchangeable answers out of the same question.
const similarGroups=[
 ["big","large"],
 ["thin","slim"],
 ["new","young"],
 ["home","house"],
 ["soccer","football"],
 ["football","play football","play soccer"],
 ["jump","hop","skip"],
 ["time","hour"],
 ["speak","say","talk","tell"],
 ["turtle","tortoise"],
 ["boat","ship"],
 ["learn","study","teach"],
 ["beautiful","pretty","nice"],
 ["clever","smart"],
 ["chair","armchair"],
 ["bag","school bag","backpack"],
 ["like","love","enjoy"],
 ["angry","cross"],
 ["travel","trip","journey"],
 ["birthday","birthday party"],
 ["sweets","sweet"],
 ["creature","animal","pet"],
 ["grape","grapes"],
 ["my","mine"],
 ["your","yours"],
 ["him","his","its"],
 ["her","its"],
 ["they","them","their"],
 ["some","any"],
 ["much","many","a lot of"],
 ["also","too"],
 ["few","some"],
 ["should","must"],
 ["a","an","the"],
 ["hi","hello"],
 ["thank you","thanks"],
 ["goodbye","bye"],
 ["wash up","wash the dishes"],
 ["afraid","scared"],
 ["kind","friendly","nice"],
 ["a piece of","a slice of"],
 ["lesson","class"],
 ["watch","clock"],
 ["begin","start"],
 ["bike","bicycle"],
 ["TV","television"],
 ["take a photo","take pictures"],
 ["have","have got","has got"],
 ["near","next to"],
 ["over","above"],
 ["below","under"],
 ["look","look at","see"],
 ["be","am","is","are","there is","there are"],
 ["listen","listen to","hear"],
 ["chicken","hen"],
 ["little","small"],
 ["plane","aeroplane"],
 ["city","town"],
 ["mum","mother","mummy"],
 ["daddy","dad","father"],
 ["aunt","auntie"],
 ["grandmother","grandma"],
 ["grandfather","grandpa"],
 ["station","train station"],
 ["opposite","in front of"],
 ["first name","name"],
 ["cup","mug"],
 ["work","job"],
 ["the USA","America"],
 ["the UK","Great Britain"],
 ["how much","how many","how much is it"],
 ["go","walk"],
 ["in","inside","into"],
 ["after","past"],
 ["pair","a pair of"],
 ["burger","hamburger"],
 ["all","everyone"],
 ["tidy up","clean your room"],
 ["fine","good"],
 ["noon","midday"],
 ["right","correct"],
 ["want","I'd like"],
 ["beautiful","beautifully"],
 ["wear","put on"],
 ["listen to music","listen to"],
 ["clean","tidy up"],
 ["test","class test"],
 ["vegetable","vegetables"],
 ["can","could"],["have supper","have dinner"],["supper","dinner"],["have a shower","take a shower"],
 ["train set","set"],["tidy","tidy up","clean"],["pool","swimming pool"],["mobile","mobile phone"],
 ["tale","fairy tale"],["wake","wake up"],["amazing","fabulous","fantastic","wonderful","lovely"],
 ["nice to meet you","nice to see you"],["case","pencil case"],["cute","pretty","lovely"],
 ["mac","raincoat"],["well","fine","OK"],["the UK","Great Britain"]
]
function conflict(a,b){
 const key=w=>w.ru.toLowerCase().replace(/ё/g,'е').split(/[,(;]/)[0].trim()
 return a.en===b.en||a.baseId===b.i||b.baseId===a.i||key(a)===key(b)||similarGroups.some(g=>g.includes(a.en)&&g.includes(b.en))
}
function alternatives(id,ids,words){
 const options=[id],seen=new Set([words[id].ru.toLowerCase()])
 const sample=pool=>{
  for(const i of mix(pool)){
   if(options.length===4)break
   const value=words[i].ru.toLowerCase()
   if(!seen.has(value) && !conflict(words[i],words[id])){seen.add(value);options.push(i)}
  }
 }
 sample(ids)
 if(options.length<4)sample(words.filter(x=>x.theme===words[id].theme).map(x=>x.i))
 if(options.length<4)sample(words.map(x=>x.i))
 return mix(options)
}
function finish(db,s,t=day()){
 const added=s.ids.filter(id=>!db.cards[id]&&!s.review)
 for(const id of s.ids){
  const r=db.cards[id]||{start:s.edition===40?t:s.events.find(e=>e.id===id)?.day??t,step:0,due:t}
  const tracks=r.tracks||[0,1].map(()=>({step:r.step,due:r.due}))
  const attempts=[]
  for(const d of [0,1]){
   const first=measured(s,id,d)
   if(!first)continue
   const x=tracks[d]
   // Viewing a due card is practice. Keep the streak and retry tomorrow.
   if(first.previewed){if(x.due<=t)x.due=t+1;continue}
   const good=first.ok&&!first.hint&&(s.edition!==40||!first.initialShown)
   attempts.push(good)
   if(!good){x.step=0;x.due=t+1}
   else if(x.due<=t){
    if(s.review)x.step=Math.min(5,x.step+1)
    x.due=t+[1,2,4,7,16,30][x.step]
    // Protect the two recall checkpoints even if a missed day shifts the schedule.
    // Answering a manually launched early practice still cannot advance a track.
    if(s.edition===40&&d===0){
     for(const delta of [7,30]){
      const date=r.start+delta
      if(t<date&&date<x.due)x.due=date
     }
    }
   }
  }
  r.tracks=tracks
  r.step=Math.min(...tracks.map(x=>x.step))
  r.due=Math.min(...tracks.map(x=>x.due))
  r.pass=attempts.length>0&&attempts.every(Boolean)
  db.cards[id]=r
 }
 db.log.push({day:t,review:s.review,events:s.events,edition:s.edition||21,
  ...(s.edition===40?{remaining:s.remaining||[],extra:s.extra,added}:{}),
  ...(s.daily?{daily:s.daily}:{}),...(s.scheduled?{scheduled:true}:{})})
 db.session=null
}
// One measurement rule for both the progress screen and the daily planner.
function firstRecall(db,delay,direction=0){
 const seen=new Set(),out=[]
 for(const log of db.log)for(const e of log.events){
  if(e.bridge||e.day-db.cards[e.id].start!==delay||seen.has(e.id))continue
  if(delay>0&&e.d===2)seen.add(e.id)
  if(e.d!==direction)continue
  seen.add(e.id)
  if(!e.initialShown&&!e.previewed)out.push({...e,ok:e.ok&&!e.hint})
 }
 return out
}

// Keep a stable order across reloads. Start with a mix of sound cues, actions
// and spatial relations. Then alternate topics within each school level.
function course(catalogue){
 const start=['mug','frog','run','red','key','meat','tree','smile','pen','under']
 const byName=new Map(catalogue.map(w=>[w.en,w]))
 const ordered=start.map(en=>byName.get(en)).filter(Boolean)
 const bands=new Map()
 for(const w of catalogue){
  if(start.includes(w.en))continue
  const rank=w.grade*2+Number(w.en.includes(' ')||['Числа','Местоимения','Полезные слова'].includes(w.theme))
  if(!bands.has(rank))bands.set(rank,new Map())
  const groups=bands.get(rank)
  if(!groups.has(w.theme))groups.set(w.theme,[])
  groups.get(w.theme).push(w)
 }
 for(const rank of [...bands.keys()].sort((a,b)=>a-b)){
  const groups=[...bands.get(rank).values()]
  for(let i=0;groups.some(g=>g[i]);i++)for(const g of groups)if(g[i])ordered.push(g[i])
 }
 // Teach the headword first even when the phrase belongs to an earlier school year.
 const seen=new Set(),result=[]
 const add=w=>{
  if(seen.has(w))return
  seen.add(w)
  if(w.baseId!==undefined)add(catalogue[w.baseId])
  result.push(w)
 }
 for(const w of ordered)add(w)
 return result
}
function readyBase(db,id){
 if(db.known.includes(id))return true
 const card=db.cards[id]
 if(!card)return false
 for(let i=db.log.length-1;i>=0;i--){
  const e=measured(db.log[i],id,0)
  if(e&&!e.previewed&&!e.initialShown)return e.ok&&!e.hint
 }
 return card.tracks?.[0]?.step>0||!!card.pass
}
function nextWords(db,ordered,n,held=[]){
 const unavailable=new Set([...db.known,...db.picked,...(db.draft?.ids||[]),...held])
 const cues=new Set(),ids=[]
 if(held.length)for(const w of ordered)if(held.includes(w.i)&&cueKey(w))cues.add(cueKey(w))
 for(const w of ordered){
  if(ids.length>=n)break
  if(db.cards[w.i]||unavailable.has(w.i)||cues.has(cueKey(w)))continue
  // Don't test two versions of the same expression as two new facts in one lesson.
  if(w.derived?!readyBase(db,w.baseId):w.baseId!==undefined&&!db.cards[w.baseId]&&!db.known.includes(w.baseId))continue
  ids.push(w.i)
  if(cueKey(w))cues.add(cueKey(w))
 }
 return ids
}
const paces=[5,10,15,25,50,75,100]
const minutes=[10,20,30,45,60]
const rate=a=>a.length?a.filter(e=>e.ok&&!e.hint).length/a.length:null
function dailyPace(db,t){
 const lessons=db.log.filter(l=>l.daily&&!l.review&&l.added?.length)
 const recent=last(lessons),size=recent?.daily.pace||10
 const index=paces.indexOf(size)
 const lower={pace:paces[Math.max(0,index-1)],reason:'lighter'}
 const same={pace:size,reason:recent?'steady':'first'}
 const tests=db.log.filter(l=>l.scheduled&&l.day===t).flatMap(l=>l.events)
  .filter(e=>e.day===t&&e.pass===1&&!e.initialShown&&!e.previewed)
 // A large number of correct reverse translations must not hide weak recall.
 const scoresToday=[0,1].map(d=>tests.filter(e=>e.d===d)).filter(a=>a.length>=5).map(rate)
 if(scoresToday.some(n=>n<.6))return {...lower,reason:'practice'}
 if(scoresToday.some(n=>n<.8))return lower
 if(!recent||recent.day===t)return same
 const final=l=>l.events.filter(e=>e.pass===3&&e.d===0&&!e.initialShown&&!e.previewed)
 if(recent.added.length<recent.daily.target||(rate(final(recent))??1)<.8)return lower
 // Promotions require two complete sets at the current pace, including a real
 // next-day test of each set. An absent measurement never stands in for success.
 const pair=lessons.slice(-2)
 if(index===paces.length-1||pair.length<2||pair[0].day===pair[1].day||
    pair.some(l=>l.daily.pace!==size||l.added.length!==size||final(l).length!==size||rate(final(l))<.95))return same
 const scores=delay=>new Map(firstRecall(db,delay).map(e=>[e.id,e]))
 const passed=(l,map,goal)=>l.added.every(i=>map.has(i))&&rate(l.added.map(i=>map.get(i)))>=goal
 const tomorrow=scores(1)
 if(!pair.every(l=>passed(l,tomorrow,.8)))return same
 if(size>=15){
  const week=scores(7)
  const cohort=last(lessons.filter(l=>l.day+7<=t&&l.daily.pace===size&&l.added.length===size))
  if(!cohort||!passed(cohort,week,.7))return same
 }
 return {pace:paces[index+1],reason:'grow'}
}

// Soft daily time budget. Count corrections and manual work, ignore long idle
// periods, and never interrupt a lesson. Predictions use the last three sessions.
const seconds=e=>Math.min(30,Math.max(1,e.ms/1000))
function dailyPlan(db,ordered,t=day()){
 const plan=dailyPace(db,t)
 const today=db.log.filter(l=>l.day===t)
 const added=today.reduce((n,l)=>n+(l.added?.length||0),0)
 const spent=today.reduce((n,l)=>n+l.events.reduce((v,e)=>v+(e.day===t?seconds(e):0),0),0)
 const available=(db.minutes||20)*60-spent
 const done=reason=>({...plan,kind:'done',ids:[],reason})
 const estimate=review=>{
  const logs=db.log.filter(l=>l.edition===40&&l.review===review).slice(-3)
  const events=logs.flatMap(l=>l.events)
  const units=events.filter(e=>review?e.pass===1:e.d===2).length
  return units?Math.max(review?1:9,events.reduce((sum,e)=>sum+seconds(e),0)/units):review?3:28
 }
 const due=Object.keys(db.cards).map(Number).filter(i=>db.cards[i].due<=t).sort((a,b)=>db.cards[a].due-db.cards[b].due)
 if(due.length){
  const unit=estimate(true),ids=[]
  let time=0
  for(const i of due){
   const cost=unit*(db.cards[i].tracks?.filter(x=>x.due<=t).length??2)
   if(ids.length===25||time+cost>available&&(ids.length||spent))break
   ids.push(i)
   time+=cost
  }
  return ids.length?{...plan,kind:'review',ids,waiting:due.length-ids.length}:done('time')
 }
 if(today.some(l=>l.daily&&!l.review)||added>=plan.pace)return done('complete')
 if(plan.reason==='practice')return done('practice')
 const target=plan.pace-added,ids=nextWords(db,ordered,target)
 if(!ids.length)return done(ordered.some(w=>!db.cards[w.i]&&!db.known.includes(w.i))?'reserved':'covered')
 const fit=Math.floor(available/estimate(false))
 if(fit<ids.length){
  // Even an unusually slow prior session must not block a fresh day forever.
  const count=last(paces.filter(n=>n<=fit))||(!spent&&Math.max(1,fit))
  if(!count)return done('time')
  return {...plan,kind:'new',ids:ids.slice(0,count),reason:'short'}
 }
 return {...plan,kind:'new',ids,reason:ids.length<target?'tail':added?'short':plan.reason}
}
return {catalog,day,cueKey,indexCues,begin,act,finish,mix,alternatives,finishSelection,measured,wrong,firstRecall,course,nextWords,dailyPlan,exchange,paces,minutes}
})()
if(typeof module!=='undefined')module.exports=Model
