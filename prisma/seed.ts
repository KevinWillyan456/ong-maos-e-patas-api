/* eslint-disable @typescript-eslint/no-explicit-any */

import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../generated/prisma/client'

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
})

const prisma = new PrismaClient({ adapter })

/**
 * Animais atualmente cadastrados no banco, com imagens e características.
 * Mantenha este array sincronizado com os dados reais do ambiente.
 */
const animals = [
  {
    nome: 'Max',
    raca: 'Golden Retriever',
    especie: 'CACHORRO',
    idade: 4,
    genero: 'MACHO',
    descricao: 'Adora brincar e correr no parque.',
    porte: 'GRANDE',
    imagens: ['https://i.ibb.co/N6H40DTf/dog-3.png'],
    caracteristicas: ['Vacinado', 'Vermifugado', 'Castrado'],
  },
  {
    nome: 'Spike',
    raca: 'Bulldog',
    especie: 'CACHORRO',
    idade: 4,
    genero: 'MACHO',
    descricao: 'Gosta de passear e conhecer novos lugares.',
    porte: 'MEDIO',
    imagens: ['https://i.ibb.co/b5sw0jpH/dog-4.png'],
    caracteristicas: ['Vacinado', 'Vermifugado'],
  },
  {
    nome: 'Bella',
    raca: 'Beagle',
    especie: 'CACHORRO',
    idade: 5,
    genero: 'FEMEA',
    descricao: 'Adora brincar com outros animais.',
    porte: 'GRANDE',
    imagens: ['https://i.ibb.co/ZRdCTVbY/dog-7.png'],
    caracteristicas: ['Vacinado'],
  },
  {
    nome: 'Brutus',
    raca: 'Dálmata',
    especie: 'CACHORRO',
    idade: 6,
    genero: 'MACHO',
    descricao: 'Gosta de dormir e descansar.',
    porte: 'MEDIO',
    imagens: ['https://i.ibb.co/3YmfBDhr/dog-5.png'],
    caracteristicas: ['Vermifugado', 'Castrado'],
  },
  {
    nome: 'Pingo',
    raca: 'Pug',
    especie: 'CACHORRO',
    idade: 7,
    genero: 'MACHO',
    descricao: 'Ama comer e experimentar novos petiscos.',
    porte: 'GRANDE',
    imagens: ['https://i.ibb.co/0RCXcDtC/dog-6.png'],
    caracteristicas: ['Castrado', 'Vermifugado', 'Vacinado'],
  },
  {
    nome: 'Luna',
    raca: 'Poodle',
    especie: 'CACHORRO',
    idade: 1,
    genero: 'FEMEA',
    descricao: 'Ama receber carinho e atenção.',
    porte: 'PEQUENO',
    imagens: ['https://i.ibb.co/mrMj3zCr/dog-9.png'],
    caracteristicas: ['Vacinado', 'Vermifugado', 'Castrado'],
  },
  {
    nome: 'Mia',
    raca: 'Sem raça definida',
    especie: 'GATO',
    idade: 2,
    genero: 'FEMEA',
    descricao: 'Gatinha tranquila que adora tomar sol e receber colo.',
    porte: 'PEQUENO',
    imagens: [
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b6/Felis_catus-cat_on_snow.jpg/960px-Felis_catus-cat_on_snow.jpg',
    ],
    caracteristicas: ['Vacinada', 'Vermifugada', 'Castrada'],
  },
  {
    nome: 'Tobby',
    raca: 'Laranja',
    especie: 'GATO',
    idade: 5,
    genero: 'MACHO',
    descricao: 'Sociável, brincalhão e ótimo com crianças.',
    porte: 'MEDIO',
    imagens: [
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/Orange_tabby_cat_sitting_on_fallen_leaves-Hisashi-01A.jpg/960px-Orange_tabby_cat_sitting_on_fallen_leaves-Hisashi-01A.jpg',
    ],
    caracteristicas: ['Vacinado', 'Castrado', 'Sociável'],
  },
  {
    nome: 'Nina',
    raca: 'Siamês',
    especie: 'GATO',
    idade: 9,
    genero: 'FEMEA',
    descricao: 'Idosa serena que procura um lar tranquilo para descansar.',
    porte: 'PEQUENO',
    imagens: [
      'https://upload.wikimedia.org/wikipedia/commons/1/16/Siamese_cat_Vaillante.JPG',
    ],
    caracteristicas: ['Vacinada', 'Castrada'],
  },
  {
    nome: 'Kiwi',
    raca: 'Calopsita',
    especie: 'PASSARO',
    idade: 1,
    genero: 'MACHO',
    descricao: 'Muito cantor e acostumado com pessoas.',
    porte: 'PEQUENO',
    imagens: [
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6c/Cockatiel_2.jpg/960px-Cockatiel_2.jpg',
    ],
    caracteristicas: ['Dócil', 'Sociável'],
  },
  {
    nome: 'Pipoca',
    raca: 'Periquito',
    especie: 'AVE',
    idade: 2,
    genero: 'FEMEA',
    descricao: 'Adora companhia e passa o dia gorjeando.',
    porte: 'PEQUENO',
    imagens: [
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4c/Melopsittacus_undulatus_mex180102.jpg/960px-Melopsittacus_undulatus_mex180102.jpg',
    ],
    caracteristicas: ['Dócil'],
  },
  {
    nome: 'Bolinha',
    raca: 'Hamster',
    especie: 'ROEDOR',
    idade: 1,
    genero: 'FEMEA',
    descricao: 'Curiosa e bastante ativa durante a noite.',
    porte: 'PEQUENO',
    imagens: [
      'https://upload.wikimedia.org/wikipedia/commons/5/5a/A_pet_hamster_named_Peach.jpg',
    ],
    caracteristicas: ['Dócil'],
  },
  {
    nome: 'Fofoca',
    raca: 'Porquinho-da-índia',
    especie: 'ROEDOR',
    idade: 2,
    genero: 'FEMEA',
    descricao: 'Calma, comilona e gosta de carinho.',
    porte: 'PEQUENO',
    imagens: [
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/Cobaya_%28Cavia_porcellus%29%2C_Tierpark_Hellabrunn%2C_M%C3%BAnich%2C_Alemania%2C_2012-06-17%2C_DD_01.JPG/960px-Cobaya_%28Cavia_porcellus%29%2C_Tierpark_Hellabrunn%2C_M%C3%BAnich%2C_Alemania%2C_2012-06-17%2C_DD_01.JPG',
    ],
    caracteristicas: ['Dócil', 'Sociável'],
  },
  {
    nome: 'Jade',
    raca: 'Iguana-verde',
    especie: 'REPTIL',
    idade: 4,
    genero: 'FEMEA',
    descricao: 'Iguana mansa, acostumada a terrário e manejo.',
    porte: 'MEDIO',
    imagens: [
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7e/Iguana_iguana_male_head.jpg/960px-Iguana_iguana_male_head.jpg',
    ],
    caracteristicas: ['Dócil'],
  },
  {
    nome: 'Tarta',
    raca: "Tigre-d'água",
    especie: 'REPTIL',
    idade: 12,
    genero: 'MACHO',
    descricao: 'Tartaruga experiente que adora tomar sol.',
    porte: 'PEQUENO',
    imagens: [
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/52/Red-eared_sliders_and_Mallard_in_Golden_Gate_Park_1.jpg/960px-Red-eared_sliders_and_Mallard_in_Golden_Gate_Park_1.jpg',
    ],
    caracteristicas: ['Dócil'],
  },
  {
    nome: 'Nemo',
    raca: 'Peixe-palhaço',
    especie: 'PEIXE',
    idade: 1,
    genero: 'MACHO',
    descricao: 'Peixinho colorido para aquários comunitários.',
    porte: 'PEQUENO',
    imagens: [
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b7/Common_clownfish.jpg/960px-Common_clownfish.jpg',
    ],
    caracteristicas: ['Sociável'],
  },
  {
    nome: 'Bola',
    raca: 'Betta',
    especie: 'PEIXE',
    idade: 2,
    genero: 'FEMEA',
    descricao: 'Betta fêmea de cores vibrantes.',
    porte: 'PEQUENO',
    imagens: [
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a7/Siamese_fighting_fish_%28Betta_splendens%29_female_orange.JPG/960px-Siamese_fighting_fish_%28Betta_splendens%29_female_orange.JPG',
    ],
    caracteristicas: [],
  },
  {
    nome: 'Thor',
    raca: 'Coelho',
    especie: 'OUTRO',
    idade: 3,
    genero: 'MACHO',
    descricao: 'Coelho curioso e acostumado com crianças.',
    porte: 'PEQUENO',
    imagens: [
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/85/Conejo_com%C3%BAn_%28Oryctolagus_cuniculus%29%2C_Tierpark_Hellabrunn%2C_M%C3%BAnich%2C_Alemania%2C_2012-06-17%2C_DD_01.JPG/960px-Conejo_com%C3%BAn_%28Oryctolagus_cuniculus%29%2C_Tierpark_Hellabrunn%2C_M%C3%BAnich%2C_Alemania%2C_2012-06-17%2C_DD_01.JPG',
    ],
    caracteristicas: ['Dócil', 'Sociável'],
  },
]

const main = async () => {
  await prisma.$transaction(async (tx: any) => {
    // Limpar dados existentes
    await tx.animal.deleteMany()

    // Criar animais com imagens e características vinculadas
    for (const { imagens, caracteristicas, ...animal } of animals) {
      await tx.animal.create({
        data: {
          ...animal,
          imagens: {
            create: imagens.map((url) => ({ url })),
          },
          caracteristicas: {
            create: caracteristicas.map((nome) => ({ nome })),
          },
        },
      })
    }

    console.log('✅ Seed executado com sucesso!')
    console.log(`📊 ${animals.length} animais criados`)
  })
}

main()
  .catch((e) => {
    console.error('❌ Erro ao executar seed:', e)
    throw e
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
