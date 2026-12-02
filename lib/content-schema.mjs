import { z } from "zod";
const text = z.string().min(1);
const bilingual = z.object({en:text,hinglish:text});
const level = z.enum(["n5","n4","n3","n2","n1"]);
const example = z.object({ja:text,translation:bilingual,tatoeba:z.number().int().positive().optional()});
const common = {level,reviewed:z.boolean()};
export const packSchema = z.object({
  version:z.literal(1),level,
  vocab:z.array(z.object({...common,id:text,ja:text,kana:text,romaji:text,meaning:bilingual,example:example.optional(),tags:z.array(text),source:z.enum(["openjlpt","manabi"])})),
  kanji:z.array(z.object({...common,id:text,ja:text,meaning:bilingual,onyomi:z.array(text),kunyomi:z.array(text),radical:text,strokes:z.number().int().positive(),words:z.array(text),mnemonic:bilingual,source:z.literal("openjlpt")})),
  grammar:z.array(z.object({...common,id:text,pattern:text,formation:text,meaning:bilingual,mistake:bilingual,compare:bilingual,examples:z.array(example).min(3),check:z.object({prompt:text,options:z.array(text).length(3),answer:text}).refine(item=>item.options.includes(item.answer))})),
});
