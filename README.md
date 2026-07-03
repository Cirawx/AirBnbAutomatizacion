# Airbnb Automation & Dashboard System

Este proyecto es un sistema integrado para la gestión automatizada y panel de control en tiempo real de departamentos de Airbnb.

## 📁 Estructura del Proyecto

* **`docker-compose.yml`**: Configuración para levantar localmente (o en tu VPS) los servicios de **n8n** y **Evolution API** (WhatsApp).
* **`supabase/`**: Scripts de base de datos SQL para crear las tablas de base de datos en Supabase (Reservas, Propiedades, Mensajes, Limpieza).
* **`n8n/`**: Workflows listos para importar en n8n:
  * Sincronización de reservas mediante iCal.
  * Extracción y parseo de correos de confirmación de Airbnb (Gmail/IMAP).
  * Envío de notificaciones y chatbot bidireccional por WhatsApp.
* **`dashboard/`**: Aplicación web SPA (Vite + React + Tailwind CSS) para visualizar la información en tiempo real.

## 🚀 Requisitos Previos

1. **Docker y Docker Compose** instalados.
2. Cuenta en **Supabase** (puedes usar el plan gratuito).
3. Una cuenta de Gmail o casilla IMAP dedicada para recibir las confirmaciones de Airbnb.
4. Un número de teléfono secundario para destinar como número de WhatsApp Bot.

---

## 🛠️ Cómo Iniciar

1. Clona o abre este directorio `/Users/camiloignacio/.gemini/antigravity/scratch/airbnb-automation` como tu espacio de trabajo (Active Workspace).
2. Levanta los servicios locales:
   ```bash
   docker-compose up -d
   ```
3. Ejecuta los scripts SQL de `supabase/schema.sql` en el SQL Editor de tu proyecto de Supabase.
4. Importa los flujos de n8n desde la carpeta `n8n/` en tu instancia de n8n (`http://localhost:5678`).
