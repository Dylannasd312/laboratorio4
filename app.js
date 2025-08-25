const inputLimite = document.getElementById("limite");
const botonGenerar = document.getElementById("generar");
const salida = document.getElementById("salida");
const textoCorto = document.getElementById("textoCorto");
const textoLargo = document.getElementById("textoLargo");

function crearWorker(fn) {
  const blob = new Blob(["onmessage = " + fn.toString()], { type: "application/javascript" });
  const url = URL.createObjectURL(blob);
  return new Worker(url);
}

function workerPares(e) {
  const limite = e.data;
  let pares = [];
  let paresNum = 2;
  for (let i = 0; i < limite; i++) {
     pares.push(paresNum);
     paresNum += 2;
  }
  postMessage(pares.join(", "));
}

function workerImpares(e) {
  const limite = e.data;
  let impares = [];
  let imparesNum = 1;
  for (let i = 0; i < limite; i++) {
     impares.push(imparesNum);
     imparesNum += 2;
  }
  postMessage(impares.join(", "));
}

function workerPrimos(e) {
  const n = e.data;
  let primos = [];

  let limite = n < 6 ? 15 : Math.ceil(n * (Math.log(n) + Math.log(Math.log(n))));

  while (primos.length < n) {
    let esPrimo = new Array(limite + 1).fill(true);
    esPrimo[0] = esPrimo[1] = false;

    for (let i = 2; i * i <= limite; i++) {
      if (esPrimo[i]) {
        for (let j = i * i; j <= limite; j += i) {
          esPrimo[j] = false;
        }
      }
    }

    primos = [];
    for (let i = 2; i <= limite && primos.length < n; i++) {
      if (esPrimo[i]) primos.push(i);
    }

    limite *= 2;
  }

  postMessage(primos.join(", "));
}


function busquedaBinaria(arr, palabra) {
  let izquierda = 0;
  let derecha = arr.length - 1;

  while (izquierda <= derecha) {
    let medio = Math.floor((izquierda + derecha) / 2);
    if (arr[medio] === palabra) {
      return true;
    } else if (arr[medio] < palabra) {
      izquierda = medio + 1;
    } else {
      derecha = medio - 1;
    }
  }
  return false;
}

botonGenerar.addEventListener("click", () => {
  salida.textContent = "Calculando...\n";

  const limite = parseInt(inputLimite.value);
  const wPares = crearWorker(workerPares);
  const wImpares = crearWorker(workerImpares);
  const wPrimos = crearWorker(workerPrimos);

  wPares.onmessage = (e) => salida.textContent += `Pares: ${e.data}\n`;
  wImpares.onmessage = (e) => salida.textContent += `Impares: ${e.data}\n`;
  wPrimos.onmessage = (e) => {
    salida.textContent += `Primos: ${e.data}\n`;

    
    const palabra = textoCorto.value.trim();
    const palabrasTexto = textoLargo.value
      .toLowerCase()
      .split(/\W+/) 
      .filter(p => p.length > 0)
      .sort();

    const existe = busquedaBinaria(palabrasTexto, palabra.toLowerCase());

    salida.textContent += `Búsqueda de "${palabra}": ${existe ? "✅ Existe" : "❌ No existe"}\n`;
  };

  wPares.postMessage(limite);
  wImpares.postMessage(limite);
  wPrimos.postMessage(limite);
});