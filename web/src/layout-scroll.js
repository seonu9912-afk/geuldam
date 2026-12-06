// Reset the shared content scrollport on route or lesson changes.
export function scrollContentToTop(){
 const scrollport=document.getElementById('contentScroll');
 if(scrollport)scrollport.scrollTop=0;
 else window.scrollTo(0,0);
}
