# Palvi Metrics Report

## Decisiones técnicas
- Elegí React + TypeScript + Vite para tener una base simple, rápida de montar y fácil de mantener.
- Usé componentes pequeños y una capa de utilidades en `src/lib/metrics.ts` para separar cálculo, formato y presentación.
- Mantengo una vista separada por dataset con tabs, para que se puedan comparar sin mezclar su comportamiento.
- Agregué gráficos con Recharts para mostrar tendencias y reducir el exceso de números en pantalla.
- Implementé manejo de valores nulos y validación básica del JSON para que la app no falle ante datos incompletos.
- La conclusión al final del reporte se genera a partir de señales del dataset, para simular una recomendación ejecutiva basada en IA sin backend.

## Segunda iteración
- Agregaría una jerarquía visual más trabajada, con mejor tipografía, espaciado y semáforos de prioridad para que la lectura ejecutiva sea más rápida.
- Convertiría la lógica de decisión en reglas más explicables y, si existiera backend, reemplazaría el mock de resumen por una generación real con IA.
- Sumaria tests unitarios para las funciones de agregación y decisión en `src/lib/metrics.ts`.
- Haría rutas separadas por dataset o estado de URL para compartir vistas específicas con otros usuarios en caso de ser necesario.
- Añadiría comparaciones contra periodos previos más explícitas y filtros de ventana temporal para profundizar el análisis.