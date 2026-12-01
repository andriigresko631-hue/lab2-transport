INSERT INTO public.routes (number, type, "from", "to", interval, accessible, price)
VALUES ('31','Автобус','Пасічна','Вокзал',25,true,15),
       ('40','Автобус','Центр','Каскад',18,true,15),
       ('7','Тролейбус','Вокзал','Крихівці',20,false,15),
       ('8','Тролейбус','Пасічна','Каскад',16,true,15)
ON CONFLICT (number, type) DO NOTHING;
