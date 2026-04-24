<?php
/**
 * Title: Projekt-Grid (Startseite)
 * Slug: sebastian-hagen/project-grid
 * Categories: sebastian-hagen
 * Description: Query Loop mit allen Posts als quadratische Thumbnails. Orderby menu_order (manuell sortierbar).
 * Keywords: grid, thumbnails, start, projekte
 */
?>
<!-- wp:query {"queryId":99,"query":{"perPage":100,"pages":0,"offset":0,"postType":"post","order":"asc","orderBy":"menu_order","inherit":false}} -->
<div class="wp-block-query">
	<!-- wp:post-template {"className":"sh-thumb-grid","layout":{"type":"grid","columnCount":4}} -->
		<!-- wp:group {"className":"sh-thumb","layout":{"type":"default"}} -->
		<div class="wp-block-group sh-thumb">
			<!-- wp:post-featured-image {"isLink":true,"aspectRatio":"1"} /-->
		</div>
		<!-- /wp:group -->
	<!-- /wp:post-template -->
</div>
<!-- /wp:query -->
