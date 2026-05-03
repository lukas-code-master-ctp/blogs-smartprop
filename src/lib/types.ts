export interface BlogSection {
  titulo: string
  meta_description: string
  slug: string
  cuerpo: string
  bloque_smartprop: string
  cta: string
}

export interface InstagramSection {
  slides: string[]
  lineamiento_grafico: string
}

export interface SocialSection {
  copy: string
  lineamiento_grafico: string
}

export interface GeneratedContent {
  blog: BlogSection
  instagram: InstagramSection
  linkedin: SocialSection
  whatsapp: SocialSection
  story: SocialSection
}

export interface FormInput {
  pillarId: string
  keyword: string
  audience: string
  angle: string
  titulo?: string
}

export interface PillarArticle {
  id: string
  title: string
  keyword: string
  audience: string
  angle: string
}

export interface GenerateRequest {
  keyword: string
  audience: string
  angle: string
}

export interface GenerateResponse {
  content?: GeneratedContent
  error?: string
  raw?: string
}
