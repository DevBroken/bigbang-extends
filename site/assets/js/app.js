// Inspirandome en el funcionamiento de React,
// pero sin usar React :D
'use strict';

const CATALOG_URL = 'https://raw.githubusercontent.com/DevBroken/bigbang-extends/main/catalog.json';
const ITEMS_PER_PAGE = 8;

const BigBangApp = (() => {

    const routes = {
        '/': '/pages/home.html',
        '/mods': '/pages/mods.html',
        '/pages': '/pages/pages.html',
        '/plugins': '/pages/plugins.html'
    };

    const pageConfig = {
        '/':   { element: 'home-grid',   type: null,   paginationId: 'home-pagination' },
        '/mods':  { element: 'mods-grid',  type: 'mod',  paginationId: 'mods-pagination' },
        '/pages': { element: 'pages-grid', type: 'page', paginationId: 'pages-pagination' },
        '/plugins': { element: 'plugins-grid', type: 'plugin', paginationId: 'plugins-pagination' }
    };

    const insert = (data = '') => {
        const SPA = document.getElementById('load-page-filter');
        if (data === '') {
            SPA.innerHTML = '<h2>Error 404: Página no encontrada</h2>';
            return false;
        }
        SPA.innerHTML = data;
        const scripts = Array.from(SPA.querySelectorAll('script[src]'));
        scripts.forEach(oldScript => {
            const src = oldScript.getAttribute('src');
            const newScript = document.createElement('script');
            newScript.src = src;
            newScript.defer = false;
            oldScript.parentNode.removeChild(oldScript);
            document.head.appendChild(newScript);
        });
    };

    const updateActiveLink = currentPath => {
        const links = document.querySelectorAll('.navbar-nav [data-link]');
        links.forEach(link => {
            const href = link.getAttribute('href');
            if (href === currentPath) {
                link.classList.add('active');
                link.setAttribute('aria-current', 'page');
            } else {
                link.classList.remove('active');
                link.removeAttribute('aria-current');
            }
        });
    };

    const formatSize = bytes => {
        if (bytes < 1024) return bytes + ' B';
        const kb = bytes / 1024;
        if (kb < 1024) return kb.toFixed(1) + ' KB';
        return (kb / 1024).toFixed(1) + ' MB';
    };

    const formatRequires = req => Object.entries(req).map(([k, v]) => `${k}: ${v}`).join('; ');

    const badgeColor = type => {
        const map = { plugin: 'primary', mod: 'warning', page: 'success', theme: 'inverse' };
        return map[type] || 'secondary';
    };

    const btnVariant = type => {
        const map = { plugin: 'primary', mod: 'warning', page: 'success', theme: 'inverse' };
        return map[type] || 'secondary';
    };

    let catalogCache = null;

    const catalog = async () => {
        if (catalogCache) return catalogCache;
        const response = await fetch(CATALOG_URL);
        if (!response.ok) throw new Error(`No se pudo cargar el catálogo (${response.status})`);
        const text = await response.text();
        catalogCache = JSON.parse(text);
        return catalogCache;
    };

    const renderCard = ext => {
        const imageHtml = ext.image
            ? `<img src="${ext.image}" class="card-img-top rounded-top rounded-6" alt="${ext.name}" loading="lazy">`
            : `<div class="bg-1 rounded-top rounded-6 d-flex flex-column align-items-center justify-content-center py-4" style="height: 180px;">
                  <span style="font-size: 2.5rem;" class="mb-2">📦</span>
                  <span class="fg-3 small fw-medium">Sin imagen</span>
              </div>`;

        return `
            <div class="col">
                <div class="card border border-secondary h-100 shadow-sm position-relative">
                    ${imageHtml}
                    <span class="badge position-absolute mt-5 ms-5 theme-${badgeColor(ext.type)}">${ext.type}</span>
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title fg-1">${ext.name}</h5>
                        <h6 class="card-subtitle mb-2 fg-2">v${ext.version}</h6>
                        <p class="card-text fg-2 flex-fill">${ext.summary}</p>
                        <div class="mt-auto small pt-2 border-top border-secondary">
                            <strong class="fg-1">Requisitos:</strong> ${formatRequires(ext.requires)}
                        </div>
                    </div>
                    <div class="card-footer border-0 bg-transparent d-flex gap-2">
                        <button class="btn-solid theme-secondary fw-semibold flex-fill" data-action="info" data-slug="${ext.slug}" aria-label="Ver más información de ${ext.name}">Ver más</button>
                        <a href="${ext.zip}" class="btn-solid theme-primary fw-semibold flex-fill" target="_blank" rel="noopener" aria-label="Descargar ZIP de ${ext.name}">Descargar ZIP</a>
                    </div>
                </div>
            </div>
        `;
    };

    const openDialog = ext => {
        const dialog = document.getElementById('extensionDialog');
        if (!dialog) return;

        document.getElementById('dialogTitle').textContent = ext.name;
        document.getElementById('dialogVersion').textContent = ext.version;
        document.getElementById('dialogType').textContent = ext.type;
        document.getElementById('dialogRequires').textContent = formatRequires(ext.requires);
        document.getElementById('dialogSize').textContent = formatSize(ext.size);
        document.getElementById('dialogSha').textContent = ext.sha256;
        document.getElementById('dialogZip').href = ext.zip;
        document.getElementById('dialogZip').textContent = ext.zip.split('/').pop();
        document.getElementById('dialogDownload').href = ext.zip;
        document.getElementById('dialogChangelog').textContent = ext.changelog || 'Sin changelog disponible.';

        if (typeof dialog.showModal === 'function') {
            dialog.showModal();
        } else {
            dialog.classList.add('show');
            dialog.style.display = 'flex';
        }
    };

    const closeDialog = () => {
        const dialog = document.getElementById('extensionDialog');
        if (!dialog) return;
        if (typeof dialog.close === 'function') {
            dialog.close();
        } else {
            dialog.classList.remove('show');
            dialog.style.display = 'none';
        }
    };

    const renderPagination = (configId, totalItems, currentPage, limit) => {
        const nav = document.getElementById(configId);
        if (!nav) return;
        const totalPages = Math.ceil(totalItems / limit);
        if (totalPages <= 1) {
            nav.innerHTML = '';
            return;
        }

        let html = '<nav aria-label="Paginación"><ul class="pagination justify-content-center">';

        html += `<li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
            <a class="page-link" href="#" data-page="${currentPage - 1}">Anterior</a>
        </li>`;

        for (let i = 1; i <= totalPages; i++) {
            html += `<li class="page-item ${i === currentPage ? 'active' : ''}">
                <a class="page-link" href="#" data-page="${i}">${i}</a>
            </li>`;
        }

        html += `<li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
            <a class="page-link" href="#" data-page="${currentPage + 1}">Siguiente</a>
        </li>`;

        html += '</ul></nav>';
        nav.innerHTML = html;

        nav.querySelectorAll('a[data-page]').forEach(link => {
            link.addEventListener('click', e => {
                e.preventDefault();
                const page = parseInt(link.getAttribute('data-page'), 10);
                const totalPages2 = Math.ceil(totalItems / limit);
                if (page >= 1 && page <= totalPages2) {
                    renderPage(window.location.pathname, page);
                }
            });
        });
    };

    const renderPage = async (path, page = 1) => {
        const config = pageConfig[path];
        if (!config) return;

        try {
            const data = await catalog();
            let extensions = data.extensions || [];

            if (config.type) {
                extensions = extensions.filter(x => x.type === config.type);
            }

            const total = extensions.length;
            const start = (page - 1) * ITEMS_PER_PAGE;
            const paginated = extensions.slice(start, start + ITEMS_PER_PAGE);

            const grid = document.getElementById(config.element);
            if (!grid) return;

            if (paginated.length === 0) {
                grid.innerHTML = `<div class="col-12 text-center fg-3 py-4">No hay ${config.type || 'extensiones'} disponibles.</div>`;
                renderPagination(config.paginationId, total, page, ITEMS_PER_PAGE);
                return;
            }

            grid.innerHTML = paginated.map(renderCard).join('');

            grid.addEventListener('click', e => {
                const btn = e.target.closest('[data-action="info"]');
                if (!btn) return;
                const slug = btn.getAttribute('data-slug');
                const ext = extensions.find(x => x.slug === slug);
                if (ext) openDialog(ext);
            });

            renderPagination(config.paginationId, total, page, ITEMS_PER_PAGE);
        } catch (err) {
            console.error(err);
            const grid = document.getElementById(config.element);
            if (grid) grid.innerHTML = `<div class="col-12 text-center text-danger py-4">Error cargando las extensiones.</div>`;
        }
    };

    const go = async path => {
        const targetPath = routes[path] ? path : '/';
        const route = routes[targetPath];
        updateActiveLink(targetPath);
        try {
            const response = await fetch(route);
            if (!response.ok) throw new Error('Error al cargar la vista');
            const html = await response.text();
            insert(html);
            renderPage(targetPath);
        } catch (error) {
            console.error(error);
        }
    };

    const navigate = url => {
        if (window.location.pathname === url) return;
        window.history.pushState(null, null, url);
        go(url);
    };

    const loadInitEvent = () => {
        document.addEventListener('click', event => {
            const link = event.target.closest('[data-link]');
            if (link) {
                event.preventDefault();
                navigate(link.getAttribute('href'));
            }
        });

        document.addEventListener('click', e => {
            const dialog = document.getElementById('extensionDialog');
            if (!dialog) return;
            if (e.target.closest('[data-dialog-close]') || e.target === dialog) {
                closeDialog();
            }
        });

        window.addEventListener('popstate', () => go(window.location.pathname));
    };

    const start = () => {
        loadInitEvent();
        go(window.location.pathname);
    };

    return { start, catalog, openDialog, closeDialog };

})();

document.addEventListener('DOMContentLoaded', BigBangApp.start);
