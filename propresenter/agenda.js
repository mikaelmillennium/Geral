// Textos da agenda. Para o próximo mês, mude só este arquivo e rode gerar.cjs.
// desloca: empurra a foto para o lado no cartão grande (negativo = esquerda)
// foto: arquivo em arte/ ; rosto: centro do rosto na foto (0 a 1) ; cabeca: largura da cabeça na foto (0 a 1)
window.AGENDA = {
  titulo: 'agenda', subtitulo: 'de janeiro',
  itens: [
    { dia: 'dom', linhas: ['9h30', '18h30'], quando: 'todo domingo', nome: ['Cultos'], selos: ['9h30', '18h30'],
      foto: 'preg', desloca: -.03, rosto: .41, cabeca: .25, fundo: ['#F07A35', '#DD4314'], texto: '#FFFFFF', selo: ['#FFFFFF', '#B23610'] },
    { dia: 'qua', linhas: ['19h30'], quando: 'toda quarta', nome: ['Culto'], selos: ['19h30'],
      foto: 'canta', rosto: .50, cabeca: .42, fundo: ['#FFFFFF', '#F6EBDD'], texto: '#C33C12', selo: ['#E64A19', '#FFFFFF'] },
    { dia: '15', linhas: ['sexta', 'P.A.S.'], quando: 'sexta, 15 de janeiro', nome: ['P.A.S.'], selos: ['nas ruas da Tijuca'],
      foto: 'reza', desloca: -.03, rosto: .50, cabeca: .34, fundo: ['#24425E', '#0E1E2C'], texto: '#FFFFFF', selo: ['#F2A33A', '#0E1E2C'] },
    { dia: '23', linhas: ['sábado', 'Essência'], quando: 'sábado, 23 de janeiro', nome: ['Essência', 'Feminina'], selos: [],
      foto: 'olha', desloca: .055, rosto: .60, cabeca: .46, fundo: ['#FBC566', '#EE9A2C'], texto: '#0E1E2C', selo: ['#0E1E2C', '#FFFFFF'] },
    { dia: '30', linhas: ['sábado', 'REMO'], quando: 'sábado, 30 de janeiro', nome: ['Consagração', 'e REMO'], selos: [],
      foto: 'ora', desloca: -.075, rosto: .32, cabeca: .50, fundo: ['#C9481C', '#8E2609'], texto: '#FFFFFF', selo: ['#FFFFFF', '#B23610'] },
  ],
};
