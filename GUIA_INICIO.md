# MatchFlow - Guía de Inicio Rápido

## 📋 Requisitos Previos

- Node.js instalado en tu computadora
- Navegador web moderno (Chrome, Firefox, Edge, Safari)
- Editor de código (opcional, pero recomendado)

## 🚀 Instalación y Configuración

### Paso 1: Instalar json-server

Abre la terminal o línea de comandos y ejecuta:

```bash
npm install -g json-server
```

### Paso 2: Descomprimir el proyecto

Descomprime el archivo `matchflow.zip` en la ubicación deseada.

### Paso 3: Iniciar el servidor

Navega a la carpeta del proyecto:

```bash
cd matchflow
```

Inicia json-server:

```bash
json-server --watch db.json --port 3000
```

Deberías ver un mensaje similar a:

```
JSON Server is running
Resources:
http://localhost:3000/usuarios
http://localhost:3000/ofertas
http://localhost:3000/matches
http://localhost:3000/reservas
```

### Paso 4: Abrir la aplicación

1. Mantén la terminal abierta con json-server ejecutándose
2. Abre el archivo `index.html` en tu navegador
3. También puedes usar un servidor local como Live Server en VS Code

## 👤 Cuentas de Prueba

El sistema viene con dos cuentas de prueba precargadas:

### Candidato
- **Email:** candidato@ejemplo.com
- **Password:** 123456

### Empresa
- **Email:** empresa@ejemplo.com
- **Password:** 123456

## 🎯 Funcionalidades Principales

### Para Candidatos:
1. **Crear y gestionar perfil**
   - Información personal
   - Experiencia y habilidades
   - Estado "Abierto a Trabajar"

2. **Ver ofertas de trabajo**
   - Explorar ofertas disponibles
   - Filtrar por ubicación
   - Ver detalles de cada oferta

3. **Gestionar matches**
   - Ver matches creados por empresas
   - Seguir el proceso de contratación
   - Ver información de contacto cuando corresponda

### Para Empresas:
1. **Crear y gestionar perfil de empresa**
   - Información corporativa
   - Descripción y sector

2. **Publicar ofertas de trabajo**
   - Crear nuevas ofertas
   - Activar/desactivar ofertas
   - Gestionar ofertas existentes

3. **Buscar candidatos**
   - Ver candidatos disponibles
   - Filtrar por profesión y habilidades
   - Ver solo candidatos con "Abierto a Trabajar" activo

4. **Crear y gestionar matches**
   - Crear matches directos con candidatos
   - Cambiar estados del proceso (pendiente → contactado → entrevista → contratado)
   - Reservar candidatos para ofertas específicas
   - Ver información de contacto según el estado

5. **Sistema de reservas**
   - Reservar candidatos para ofertas específicas
   - Bloqueo automático para otras empresas
   - Liberación al finalizar el proceso

## 🔄 Flujo de Trabajo Típico

1. **Candidato:**
   - Se registra y crea su perfil
   - Activa "Abierto a Trabajar"
   - Explora ofertas disponibles
   - Espera a que empresas creen matches

2. **Empresa:**
   - Se registra y crea perfil de empresa
   - Publica ofertas de trabajo
   - Busca candidatos disponibles
   - Crea matches directos
   - Opcionalmente reserva candidatos
   - Gestiona el proceso de contratación

## 📝 Reglas de Negocio Implementadas

✅ Candidatos solo visibles si "Abierto a Trabajar" está activo
✅ Empresas crean matches (candidatos no postulan)
✅ Sistema de reservas con bloqueo
✅ Información de contacto visible solo después de contactar
✅ Estados de match: pendiente, contactado, entrevista, contratado, descartado
✅ Sistema de caché con localStorage
✅ Almacenamiento de sesión con cookies

## 🛠️ Tecnologías Utilizadas

- **Frontend:** HTML5, CSS3, JavaScript (vanilla)
- **UI Framework:** Bootstrap 5
- **Icons:** Bootstrap Icons
- **Backend simulado:** json-server
- **Almacenamiento:** localStorage + cookies
- **Caché:** Sistema custom con expiración

## 📱 Características del Código

- JavaScript nivel básico (sin funciones avanzadas)
- Sin uso de ES6+ features complejas
- Código comentado y fácil de entender
- Estructura clara y organizada
- Ideal para estudiantes principiantes

## 🔍 Solución de Problemas

### El servidor no inicia
- Verifica que json-server esté instalado: `npm list -g json-server`
- Reinstala si es necesario: `npm install -g json-server`

### No se cargan los datos
- Verifica que json-server esté ejecutándose en el puerto 3000
- Abre http://localhost:3000 en el navegador para verificar
- Revisa la consola del navegador (F12) para errores

### Problemas de CORS
- Usa json-server (maneja CORS automáticamente)
- O abre los archivos con un servidor local (Live Server, http-server, etc.)

### Los cambios no se guardan
- Verifica que json-server tenga permisos de escritura en db.json
- Reinicia json-server si es necesario

## 📚 Estructura de Archivos

```
matchflow/
├── index.html              # Página principal
├── login.html             # Inicio de sesión
├── registro.html          # Registro de usuarios
├── candidato.html         # Dashboard candidato
├── empresa.html           # Dashboard empresa
├── ofertas.html           # Listado de ofertas
├── candidatos.html        # Búsqueda de candidatos (empresa)
├── matches.html           # Gestión de matches
├── db.json               # Base de datos JSON
├── README.md             # Documentación principal
├── GUIA_INICIO.md        # Esta guía
├── css/
│   └── styles.css        # Estilos personalizados
└── js/
    ├── auth.js           # Autenticación
    ├── cache.js          # Sistema de caché
    ├── candidato.js      # Lógica candidato
    ├── empresa.js        # Lógica empresa
    ├── ofertas.js        # Gestión de ofertas
    └── matches.js        # Gestión de matches
```

## 🎓 Para Estudiantes

Este proyecto está diseñado para estudiantes que están aprendiendo:
- HTML básico
- CSS con Bootstrap
- JavaScript vanilla nivel principiante
- Fetch API para consumir APIs REST
- Manipulación del DOM
- LocalStorage y cookies
- Conceptos básicos de autenticación
- CRUD operations

El código evita intencionalmente:
- Arrow functions
- Template literals complejos
- Destructuring
- Async/await (usa Promises con .then())
- Spread operator
- Métodos modernos de arrays (map, filter, reduce)

## 💡 Próximos Pasos para Mejorar

Si quieres extender el proyecto, considera:
- Agregar validación de formularios más robusta
- Implementar paginación en listados
- Agregar sistema de mensajería interno
- Crear dashboard con gráficos
- Implementar búsqueda avanzada
- Agregar notificaciones
- Mejorar el diseño responsive

## 📞 Soporte

Si tienes problemas:
1. Revisa la consola del navegador (F12)
2. Verifica que json-server esté ejecutándose
3. Asegúrate de estar usando las cuentas de prueba correctas
4. Reinicia el servidor si es necesario

---

¡Disfruta explorando MatchFlow! 🚀
