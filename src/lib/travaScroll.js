import { useLayoutEffect } from 'react'

/* TRAVA A ROLAGEM DO FUNDO enquanto um pop-up está aberto.
 *
 * No celular, véu por cima não basta: o dedo arrasta e a coleção rola ATRÁS
 * do pop-up. `overflow:hidden` no body também não segura o toque no iOS — só
 * `position:fixed` segura. Mas fixar o body zera o scroll, então guardo onde
 * a pessoa estava e devolvo ao soltar.
 *
 * CONTADOR, não booleano: dois pop-ups podem se empilhar (uma Pergunta por
 * cima do Editor). O último a fechar é quem destrava, e só ele devolve o
 * scroll — por isso a posição é guardada uma vez, na primeira trava. */
let abertos = 0
let scrollSalvo = 0

/* Alguns pop-ups dão foco a um campo ao abrir, e o navegador rola a janela
 * pro topo nesse foco — tudo no mesmo commit, ANTES do efeito que trava. Aí
 * `window.scrollY` já leria 0 e a pessoa voltaria pro topo ao fechar. Por isso
 * guardo o último scroll REAL num rastreador passivo (o evento do foco-pro-topo
 * só dispara depois) e é esse valor que a trava usa. */
let ultimoScroll = typeof window !== 'undefined' ? window.scrollY : 0
if (typeof window !== 'undefined') {
  window.addEventListener('scroll', () => {
    if (abertos === 0) ultimoScroll = window.scrollY
  }, { passive: true })
}

function travar() {
  if (abertos++ > 0) return
  scrollSalvo = ultimoScroll
  const b = document.body
  // compensa a barra de rolagem que some ao fixar: sem isto o conteúdo do
  // desktop pula uns 15px para a direita quando o modal abre
  const barra = window.innerWidth - document.documentElement.clientWidth
  b.style.position = 'fixed'
  b.style.top = `-${scrollSalvo}px`
  b.style.left = '0'
  b.style.right = '0'
  b.style.width = '100%'
  if (barra > 0) b.style.paddingRight = `${barra}px`
}

function destravar() {
  if (--abertos > 0) return
  const b = document.body
  b.style.position = ''
  b.style.top = ''
  b.style.left = ''
  b.style.right = ''
  b.style.width = ''
  b.style.paddingRight = ''
  window.scrollTo(0, scrollSalvo)
  ultimoScroll = scrollSalvo
}

export function useTravaScroll(ativo) {
  useLayoutEffect(() => {
    if (!ativo) return
    travar()
    return destravar
  }, [ativo])
}
