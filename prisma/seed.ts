/* eslint-disable @typescript-eslint/no-explicit-any */

import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../generated/prisma/client'

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL
})

const prisma = new PrismaClient({ adapter })

const main = async () => {
  await prisma.$transaction(async (tx: any) => {
    // Limpar dados existentes
    await tx.animal.deleteMany()

    // Animais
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
        caracteristicas: ['Vacinado', 'Vermifugado', 'Castrado']
      },
      {
        nome: 'Luna',
        raca: 'Poodle',
        especie: 'CACHORRO',
        idade: 3,
        genero: 'FEMEA',
        descricao: 'Ama receber carinho e atenção.',
        porte: 'PEQUENO',
        imagens: ['https://i.ibb.co/mrMj3zCr/dog-9.png'],
        caracteristicas: ['Vacinado', 'Vermifugado', 'Castrado']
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
        caracteristicas: ['Vacinado', 'Vermifugado']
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
        caracteristicas: ['Vacinado']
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
        caracteristicas: ['Vermifugado', 'Castrado']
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
        caracteristicas: ['Castrado', 'Vermifugado', 'Vacinado']
      }
    ]

    const excludeKeys = ['imagens', 'caracteristicas']
    const animalsWithoutImagesAndFeatures = animals.map((animal) =>
      Object.fromEntries(
        Object.entries(animal).filter(([key]) => !excludeKeys.includes(key))
      )
    )

    // Criar animais
    await tx.animal.createMany({
      data: animalsWithoutImagesAndFeatures
    })

    // Buscar animais criados
    const animalRecords = await tx.animal.findMany()

    // Criar imagens dos animais
    for (const [index, animal] of animalRecords.entries()) {
      const animalData = animals[index]
      if (animalData) {
        await tx.imagem.createMany({
          data: animalData.imagens.map((url: string) => ({
            url,
            animal_id: animal.id
          }))
        })
      }
    }

    // Criar características dos animais
    for (const [index, animal] of animalRecords.entries()) {
      const animalData = animals[index]
      if (animalData) {
        await tx.caracteristicaAnimal.createMany({
          data: animalData.caracteristicas.map((nome: string) => ({
            nome,
            animal_id: animal.id
          }))
        })
      }
    }

    console.log('✅ Seed executado com sucesso!')
    console.log(`📊 ${animalRecords.length} animais criados`)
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
