# Dashboard Ángel · Trabem Flex

Dashboard personal de marketing de Ángel para Trabem Flex. Diseño limpio por bloques: lo esencial a la vista y el detalle se despliega al tocar. Pensado para el iPhone (y el ordenador):

- **En tiempo real**: lo que apunta una persona aparece al momento en los demás dispositivos (con Supabase).
- **App en la pantalla de inicio** del iPhone: se abre a pantalla completa, con barra de pestañas abajo y sin conexión.
- **Apuntar al momento**: en la pestaña *Semana*, botones + y − para llamadas, demos agendadas y realizadas (clínicas y hospitales) y propuestas.

Es una web estática sin proceso de build: `index.html`, `styles.css`, `config.js`, `data.js`, `sync.js`, `app.js`, `sw.js` y `manifest.webmanifest`.

## Secciones

| Sección | Qué hace |
| --- | --- |
| Resumen | «Ahora toca», demos del mes frente al objetivo (5 clínicas + 2 hospitales), las tres métricas de marketing, demos por mes, embudo y contenido de la semana |
| Tareas | Lo que te toca hacer, con fecha, por qué y los pasos uno a uno para marcar. Rutina semanal que se reinicia cada lunes. Puedes añadir tareas propias |
| Semana | Contadores + / − de la semana en curso (en el iPhone) o tabla completa (en el ordenador) |
| Contenido | Banco de ideas y textos para LinkedIn con pilar, perfil, formato, estado y fecha. Botón «Copiar texto» para pegar en LinkedIn. Reparto del mes por pilares |
| Tests A/B, Objetivos, Dedicación, Equipo y rutinas, Estrategia | En el ordenador, en el menú lateral. En el iPhone, en «Más» |

Para cambiar las tareas y los textos iniciales: `data_tareas.js` y `data_contenido.js`.

--- | --- |
| Resumen | Demos del mes frente al objetivo (5 clínicas + 2 hospitales), las tres métricas de marketing frente a la referencia, demos por mes, embudo y siguientes tareas |
| Semana | Contadores + / − de la semana en curso (en el iPhone) o tabla completa (en el ordenador), gráficos y resumen mensual. Las semanas nuevas se añaden solas |
| Plan 90 días | Checklist por mes con filtro por persona |
| Tests A/B | Contactos y conversiones por versión, tasa calculada, aviso de muestra pequeña, ganador y aprendizaje |
| Más | Objetivos, Dedicación, Equipo y rutinas, Estrategia, estado de la sincronización y datos |

---

## 1. Activar el tiempo real con Supabase (gratis, unos 10 minutos)

Sin este paso el dashboard funciona igual, pero cada dispositivo guarda sus propios datos.

1. Crea una cuenta y un proyecto en [supabase.com](https://supabase.com) (región Europa).
2. En **SQL Editor**, pega y ejecuta el contenido de `supabase/schema.sql`. Crea la tabla, la protege para que solo el equipo con sesión pueda leer y escribir, y activa el tiempo real.
3. En **Authentication → Sign In / Providers**, desactiva *Allow new users to sign up* (así nadie de fuera puede registrarse).
4. En **Authentication → Users → Add user**, crea **solo tu usuario** con email y contraseña (marca *Auto Confirm User*). Es un dashboard personal: nadie más tiene acceso.
5. En **Project Settings → API** copia la *Project URL* y la clave *anon* / *publishable* y pégalas en `config.js`:

```js
window.TRABEM_CONFIG = window.TRABEM_CONFIG || {
  supabaseUrl: "https://xxxxxxxx.supabase.co",
  supabaseAnonKey: "eyJhbGciOi...",
};
```

La clave *anon* puede estar en el código: es pública por diseño. Lo que protege los datos es el login y las políticas de `schema.sql`.

Al iniciar sesión por primera vez se suben los datos que tengas en ese navegador; a partir de ahí ves lo mismo en el iPhone y en el ordenador. En *Más → Sincronización* se ve el estado: **En directo**, **Conectando…** o **Sin conexión** (los cambios se envían solos al volver la conexión).

## 2. Subirlo a GitHub

```bash
cd trabem-dashboard
git init
git add .
git commit -m "Dashboard de marketing Trabem"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/trabem-dashboard.git
git push -u origin main
```

Usa un repositorio **privado**.

## 3. Desplegarlo en Vercel

1. En [vercel.com](https://vercel.com): *Add New → Project* e importa el repositorio.
2. *Framework Preset*: **Other**. Deja vacíos *Build Command* y *Output Directory*. Pulsa *Deploy*.
3. Cada `git push` vuelve a desplegarlo solo.

Con Supabase activado, los datos ya están protegidos con login. Si además quieres que nadie de fuera vea ni la pantalla de login, activa *Settings → Deployment Protection*; ten en cuenta que en la app de pantalla de inicio puede pedirte iniciar sesión en Vercel de vez en cuando.

## 4. Añadirlo a la pantalla de inicio del iPhone

1. Abre la URL de Vercel en **Safari**.
2. Pulsa **Compartir** → **Añadir a pantalla de inicio** → **Añadir**.
3. Abre la app desde el icono e inicia sesión. La sesión se queda guardada.

Notas del iPhone:
- La app de la pantalla de inicio tiene su propio almacenamiento, distinto del de Safari. Con Supabase da igual: al iniciar sesión carga los datos del equipo.
- Al volver a la app después de un rato, se recarga sola con los últimos datos.

---

## Para cambios futuros

- Datos iniciales: `data.js` (semanas, objetivos, tests, horas), `data_tareas.js` (tareas y rutina) y `data_contenido.js` (ideas y textos de LinkedIn).
- Si cambias archivos, sube el número de `VERSION` en `sw.js` para que los iPhone descarguen la versión nueva.
- Exportar / Importar datos (en *Más*) descarga o carga un `.json` con todo, como copia de seguridad.
