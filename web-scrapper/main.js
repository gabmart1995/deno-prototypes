import { DOMParser } from '@b-fuze/deno-dom';

/**
 * manejador de la peticion principal
 * @param {string} html 
 * @returns {Promise<void>}
 */
function handleHtml(html) {
  const document = new DOMParser().parseFromString(html, 'text/html');
  
  // extraemos los encabezados
  const title = document.querySelector('title').textContent.trim();
  const headings = Array.from(document.querySelectorAll('h1'))
    .map(heading => heading.textContent.trim());
  
  // extraemos las categorias
  const categories = Array
    .from(document.querySelectorAll('aside .side_categories > ul li a'))
    .map(element => {
      return {
        name: element.textContent.trim(),
        link: element.getAttribute('href'),
    }
  });

  // extraemos los libros
  const books = Array
    .from(document.querySelectorAll('section ol.row li'))
    .map(bookElement => {
      const bookLink = bookElement.querySelector('.image_container a');
      const bookImageSrc = bookLink.querySelector('img');
      const bookTitle = bookElement.querySelector('h3');
      const bookPrice = bookElement.querySelector('.product_price .price_color');

      return {
        link: bookLink.getAttribute('href').trim(),
        image: bookImageSrc.getAttribute('src').trim(),
        title: bookTitle.textContent.trim(),
        price: bookPrice.textContent.trim()
      }
    }); 
  
  // console.log({title, headings, categories, books});
  const data = JSON.stringify({title, headings, categories, books}, null, 4);

  return Deno.writeTextFile('books.json', data);
}

fetch('https://books.toscrape.com/')
  .then(response => {
    if (!response.ok) throw new Error(`Hubo un problema de conexion`);
    return response.text();
  })
  .then(handleHtml)
  .then(() => console.log('Archivo JSON generado con exito'))
  .catch(error => {
    console.error(`An unexpected error occurred: ${error.message}`);
  });