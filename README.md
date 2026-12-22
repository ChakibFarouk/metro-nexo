# Metro Nexo

Explora un metro ficticio de 22 estaciones y compara el trayecto más rápido con el que requiere menos transbordos.

[Probar la aplicación](https://chakibfarouk.github.io/metro-nexo/) · [Portfolio de Chakib Farouk](https://chakibfarouk.github.io/#proyectos)

## Uso

Escoge dos paradas en el plano o en las listas y cambia el criterio de búsqueda. Puedes invertir el recorrido, ampliar el plano y ver la red completa. Los minutos son ficticios.

## Implementación

Cada estado del algoritmo de Dijkstra es un par de estación y línea. Un cambio de línea suma 4 minutos. El modo de menos transbordos compara primero el número de cambios y luego el tiempo acumulado.

## Ejecución local

HTML, CSS y JavaScript sin dependencias. Desde la carpeta del proyecto ejecuta `python3 -m http.server 8000` y abre http://localhost:8000/. Los cambios se descartan al recargar la página.
