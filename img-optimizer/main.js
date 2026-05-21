/**
 * @author gabmart1995
 * @example ./img-optimizer -i test.png -f jpg -q 80
 * 
 * Modulo de creacion de un compresor de imagenes
 * usando webasembly directamente sin necesidad de dependencias externas de C
*/
import { parseArgs } from '@std/cli';
import { extname, basename, join, dirname } from '@std/path';

import { Image } from 'imagescript';

import ora from 'ora';
import chalk from 'chalk';

async function main() {
    /**@type {{
        input: string | undefined,
        i: string | undefined, 
        output: string | undefined,
        o: string | undefined,
        format: string,
        f: string,
        quality: number,
        q: number
        width: number | undefined,
        w: number | undefined,
        height: number | undefined,
        h: number | undefined,
    }}*/
    const args = parseArgs(Deno.args, {
        alias: {
            width: 'w',
            height: 'h',
            input: 'i',
            output: 'o',
            quality: 'q',
            format: 'f'
        },
        default: {
            format: 'jpg',
            quality: 80
        }
    });

    if (Deno.args.length === 0) {
       console.log(`
Deno Img Optimizer

Compresor y convertidor de imagenes desde linea de comandos
Autor: gabmart1995 Version: 0.01
    
    Opciones:
    -i, --input <path>', 'Ruta de la imagen de entrada'
    -o, --output <path>', 'Ruta de la imagen de salida (opcional)'
    -f, --format <type>', 'Formato de salida (jpeg, png, webp, etc.)', 'jpg'
    -q, --quality <number>', 'Calidad de la imagen (0-100)', '80'
    -w, --width <number>', 'Ancho de la imagen (opcional)'
    -h, --height <number>', 'Alto de la imagen (opcional)'
        `); 
        
        Deno.exit(0);
    }

    const spinner = ora('Procesando imagen ...\n').start();

    try {
        let outputPath = args.o ?? args.output; 
        let width = Image.RESIZE_AUTO, height = Image.RESIZE_AUTO;
        
        const format = args.f ?? args.format;

        // validamos la entrada de archivo
        if ((!args.input || !args.i) || (args.input.length === 0 || args.i.length === 0)) {
            throw new Error(`Input file not found.`);
        }

        // validamos la calidad entre 0 - 100
        if ((args.q < 1 || args.q > 100) || (args.quality < 1 || args.quality > 100)) {
            throw new Error(`Error: La calidad debe estar entre 0 y 100`);
        }

        // validamos el formato con expr regulares
        if (!(/jpg|png|webp|jpeg/).test(format)) {
            throw new Error(`Error: formato no soportado`);
        }

        // validamos la salida
        if ((!args.o || !args.output) || (args.o.length === 0 || args.output.length === 0)) {
            const fileExtension = extname(args.i ?? args.input);
            const baseName = basename(args.i ?? args.input, fileExtension);
           
            outputPath = join(dirname(args.i ?? args.input), `${baseName}_converted.${format}`);
        }

        // validamos la altura y anchura
        if (args.w || args.width) width = Number.parseInt(args.w ?? args.width);
        if (args.h || args.height) height = Number.parseInt(args.h ?? args.height);

        const imageFile = await Deno.readFile(args.i ?? args.input);
        const image = await Image.decode(imageFile);
        
        // ejecutamos el redimension si cambia la dimesiones
        if (width !== Image.RESIZE_AUTO || height !== Image.RESIZE_AUTO) {
            image.resize(width, height);
        } 
        
        // encodeamos la imagen para generarla
        let optimizedData;

        if (format === 'png') {
            /** El valor del encode del png va desde el 0 al 3 */
            optimizedData = await image.encode(3);

        } else {
            /**
             * El creador de la libreria no implemento la funcion webp
             * hay que sustituir el valor por el jpeg
             */
            optimizedData = await image.encodeJPEG(args.q ?? args.quality);
        }

        // escribimos el archivo
        await Deno.writeFile(outputPath, optimizedData);

        spinner.succeed(chalk.green('Conversion aplicada con éxito!'));
        console.log(chalk.blue('Archivo de salida:'), outputPath);

    } catch (error) {
        if (error instanceof Deno.errors.NotFound) {
            console.error(chalk.red(`Input file ${args.i ?? args.input} not found.`));
            Deno.exit(1);
        }

        if (error instanceof Deno.errors.PermissionDenied) {
            console.error(chalk.red(`Permission denied -- Input file ${args.i ?? args.input}`));
            Deno.exit(1);    
        }

        if (error instanceof Deno.errors.IsADirectory) {
            console.error(chalk.red(`File is a directory`));
            Deno.exit(1);    
        }

        console.error(chalk.red(`An unexpected error occurred: ${error.message}`));
        Deno.exit(1);
    }
}

main();