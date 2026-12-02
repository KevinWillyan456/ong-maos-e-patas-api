import type {
  Animal,
  CaracteristicaAnimal,
  Imagem,
} from '../../generated/prisma/client'

/**
 * Tipo de Animal com relações incluídas
 * Usado quando buscamos animais com imagens e características
 */
export type AnimalWithRelations = Animal & {
  imagens: Imagem[]
  caracteristicas: CaracteristicaAnimal[]
}

/**
 * Tipo de Animal para listagem de adoção (público)
 */
export type AnimalAdoptResponse = {
  id: string
  nome: string | null
  idade: number | null
  genero: string
  descricao: string | null
  especie: string
  raca: string | null
  porte: string | null
  criado_em: Date
  /** Nulo enquanto o animal está disponível; preenchido após a adoção */
  adotado_em: Date | null
  imagens: Imagem[]
  caracteristicas: CaracteristicaAnimal[]
}
