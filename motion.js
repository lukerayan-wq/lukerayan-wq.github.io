const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const root = document.documentElement
const inspect = document.querySelector('.inspect')
const returning = performance.getEntriesByType('navigation')[0]?.type === 'back_forward'
if (returning) root.classList.add('returning')

// Keep normal anchor behavior if storage is unavailable or the case was opened directly.
try {
  const key = 'luke:case'
  if (!inspect) {
    document.querySelectorAll('.card a:not(.demo),.row a').forEach(link => {
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
        history.replaceState({...history.state, returnY: scrollY}, '')
        sessionStorage.setItem(key, JSON.stringify([link.href, Date.now()]))
      })
    })
    addEventListener('pageshow', event => {
      if ((event.persisted || returning) && history.state?.returnY != null)
        scrollTo({top:history.state.returnY,behavior:'instant'})
    })
  } else {
    const [url,time] = JSON.parse(sessionStorage.getItem(key) || '[]')
    sessionStorage.removeItem(key)
    if (url === location.href && Date.now()-time < 15000)
      history.replaceState({fromPortfolio:true}, '')
    if (history.state?.fromPortfolio && history.length > 1) {
      const back = document.querySelector('article>a')
      back.textContent = '← Back to portfolio'
      back.addEventListener('click', e => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        history.back()
      })
    }
  }
} catch { /* Native Back and All projects remain available. */ }

if ('IntersectionObserver' in window && Element.prototype.animate && !returning) {
  const observer = new IntersectionObserver(entries => {
    for (const {target,isIntersecting} of entries) {
      if (!isIntersecting) continue
      observer.unobserve(target)
      if (!reduced.matches && !target.matches(':focus-within'))
        target.animate([{opacity:.25,transform:'translateY(12px)'},{opacity:1,transform:'none'}],
          {duration:410,easing:'cubic-bezier(.2,.75,.25,1)'})
    }
  })
  document.querySelectorAll('.card,.local-first,#approach h2,#approach section,.row,.pair section,.callout,details').forEach(el => {
    if (el.getBoundingClientRect().top >= innerHeight) observer.observe(el)
  })
}

if (inspect && 'showModal' in document.createElement('dialog')) {
  const dialog = document.createElement('dialog')
  dialog.setAttribute('aria-labelledby','caption')
  dialog.innerHTML = '<div class="tools"><strong id="caption"></strong><button type="button">Zoom in</button><button type="button" autofocus>Close ×</button></div><div class="viewport" tabindex="0" role="region" aria-label="Screenshot, use arrow keys to pan when zoomed"></div>'
  dialog.querySelector('strong').textContent = document.querySelector('h1').textContent
  const pane = dialog.querySelector('.viewport')
  pane.append(inspect.querySelector('img').cloneNode())
  const [zoom,close] = dialog.querySelectorAll('button')
  document.body.append(dialog)
  inspect.setAttribute('aria-haspopup','dialog')
  inspect.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    dialog.showModal()
  })
  function toggle(e) {
    const box = pane.querySelector('img').getBoundingClientRect()
    const point = e.target.tagName === 'IMG'
    const x = point ? (e.clientX-box.left)/box.width : .5
    const y = point ? (e.clientY-box.top)/box.height : .5
    const large = pane.classList.toggle('zoom')
    zoom.textContent = large ? 'Fit image' : 'Zoom in'
    if (large) {
      pane.scrollLeft = x*pane.scrollWidth-pane.clientWidth/2
      pane.scrollTop = y*pane.scrollHeight-pane.clientHeight/2
      pane.focus({preventScroll:true})
    }
  }
  zoom.onclick = toggle
  pane.querySelector('img').onclick = toggle
  close.onclick = () => dialog.close()
  dialog.onclick = e => { if (e.target === dialog) dialog.close() }
  dialog.onclose = () => {
    pane.classList.remove('zoom')
    zoom.textContent = 'Zoom in'
    inspect.focus({preventScroll:true})
  }
}

const processView = document.querySelector('.process')
if (processView) {
  const panels = [...processView.querySelectorAll('section')]
  const tabs = document.createElement('div')
  tabs.setAttribute('role','tablist')
  tabs.setAttribute('aria-label','My approach')
  const buttons = panels.map((panel,index) => {
    const button = document.createElement('button')
    button.id = 'stage-'+index
    panel.id = 'panel-'+index
    button.setAttribute('role','tab')
    button.setAttribute('aria-controls',panel.id)
    button.innerHTML = '<b aria-hidden="true">0'+(index+1)+'</b>'+panel.dataset.stage
    panel.setAttribute('role','tabpanel')
    panel.setAttribute('aria-labelledby',button.id)
    panel.tabIndex = 0
    button.onclick = () => select(index)
    button.onkeydown = event => {
      const count = panels.length
      const next = {ArrowLeft:(index+count-1)%count,ArrowRight:(index+1)%count,Home:0,End:count-1}[event.key]
      if (next == null) return
      event.preventDefault()
      select(next)
      buttons[next].focus()
    }
    tabs.append(button)
    return button
  })
  function select(index) {
    if (history.state?.stage !== index && (index || history.state?.stage)) {
      try { history.replaceState({...history.state,stage:index}, "") } catch {}
    }
    tabs.style.setProperty('--step',index*100+'%')
    buttons.forEach((button,i) => {
      button.tabIndex = index===i ? 0 : -1
      button.setAttribute('aria-selected',index===i)
      panels[i].hidden = i!==index
    })
  }
  processView.prepend(tabs)
  processView.classList.add('enhanced')
  select(history.state?.stage || 0)

  const projects = document.querySelector('#projects')
  const approach = document.querySelector('#approach')
  const nav = document.querySelectorAll('nav a[href*="#"]')
  let current
  function track() {
    const bottom = scrollY+innerHeight >= root.scrollHeight-2
    const active = bottom || approach.getBoundingClientRect().top <= 95 ? 1 :
      projects.getBoundingClientRect().top <= 95 + parseFloat(getComputedStyle(projects).scrollMarginTop) ? 0 : -1
    if (current===active) return
    current=active
    nav.forEach((link,i)=>i===active ? link.setAttribute('aria-current','location') : link.removeAttribute('aria-current'))
  }
  for (const event of ['scroll','resize','pageshow','hashchange']) addEventListener(event,track,{passive:true})
  track()
} else {
  document.querySelector('nav a[href$="#projects"]').setAttribute('aria-current','location')
}

if ('IntersectionObserver' in window) {
  const accents = new IntersectionObserver(entries => {
    for (const entry of entries) entry.target.classList.toggle('lit',entry.isIntersecting)
  })
  document.querySelectorAll('h2').forEach(title=>accents.observe(title))
}

document.querySelectorAll('.hero,.card,.inspect').forEach(surface=>{
  const distance = surface.matches('.hero') ? 18 : 4
  let frame
  surface.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse' || reduced.matches) return
    cancelAnimationFrame(frame)
    frame=requestAnimationFrame(()=>{
      const box=surface.getBoundingClientRect()
      const x=e.clientX-box.left,y=e.clientY-box.top
      surface.style.setProperty('--x',x+'px')
      surface.style.setProperty('--y',y+'px')
      surface.style.setProperty('--dx',(x/box.width-.5)*2*distance+'px')
      surface.style.setProperty('--dy',(y/box.height-.5)*2*distance+'px')
    })
  })
  surface.addEventListener('pointerleave',()=>{
    cancelAnimationFrame(frame)
    for (const prop of ['--dx','--dy','--x','--y']) surface.style.removeProperty(prop)
  })
})
