# MatchFlow - Plataforma de Contratación

## Descripción
MatchFlow es una plataforma de contratación que conecta empresas con candidatos disponibles mediante un sistema de matchmaking directo.

## Estructura del Proyecto

```
matchflow/
├── index.html                 # Página principal
├── candidato.html            # Dashboard del candidato
├── empresa.html              # Dashboard de la empresa
├── login.html                # Página de login
├── registro.html             # Página de registro
├── ofertas.html              # Lista de ofertas de trabajo
├── candidatos.html           # Búsqueda de candidatos (solo empresas)
├── matches.html              # Gestión de matches
├── css/
│   └── styles.css           # Estilos personalizados
├── js/
│   ├── auth.js              # Autenticación
│   ├── candidato.js         # Lógica del candidato
│   ├── empresa.js           # Lógica de la empresa
│   ├── ofertas.js           # Gestión de ofertas
│   ├── matches.js           # Gestión de matches
│   └── cache.js             # Sistema de caché
└── db.json                   # Base de datos para json-server
```

## Instalación

1. Instalar json-server:
```bash
npm install -g json-server
```

2. Iniciar el servidor:
```bash
json-server --watch db.json --port 3000
```

3. Abrir index.html en el navegador

## Reglas de Negocio

- Los candidatos solo son visibles si tienen "Abierto a Trabajar" activo
- Las empresas crean matches directos (los candidatos no postulan)
- Un candidato reservado no puede ser reservado por otra empresa
- La información de contacto solo es visible cuando el match está "contactado"

## Tecnologías

- HTML5
- Bootstrap 5
- JavaScript (nivel básico)
- json-server (backend simulado)
