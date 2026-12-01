CREATE TABLE IF NOT EXISTS routes (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  number text NOT NULL CHECK (length(trim(number)) BETWEEN 1 AND 80),
  type text NOT NULL CHECK (type IN ('Автобус', 'Тролейбус')),
  "from" text NOT NULL CHECK (length(trim("from")) BETWEEN 1 AND 80),
  "to" text NOT NULL CHECK (length(trim("to")) BETWEEN 1 AND 80),
  interval integer NOT NULL CHECK (interval > 0),
  accessible boolean NOT NULL,
  price numeric NOT NULL CHECK (price BETWEEN 0 AND 100000),
  UNIQUE (number, type)
);
INSERT INTO routes (number, type, "from", "to", interval, accessible, price)
VALUES ('22','Автобус','Вокзал','Каскад',15,true,15),
       ('2','Тролейбус','Вокзал','Пасічна',12,true,15),
       ('27','Автобус','Центр','Крихівці',20,false,15),
       ('4','Тролейбус','Каскад','Центр',18,false,15)
ON CONFLICT (number, type) DO NOTHING;

