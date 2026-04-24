<?php
/**
 * Sebastian Hagen — Fotografie Block Theme
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action( 'after_setup_theme', function () {
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'title-tag' );
	add_theme_support( 'html5', [ 'search-form', 'gallery', 'caption', 'style', 'script' ] );
	add_theme_support( 'responsive-embeds' );
	add_theme_support( 'editor-styles' );
	add_theme_support( 'align-wide' );

	// Manuelle Reihenfolge von Posts via "Reihenfolge"-Feld im Block-Editor
	add_post_type_support( 'post', 'page-attributes' );

	register_nav_menus( [
		'primary'   => __( 'Primärmenü (oben links)', 'sebastian-hagen' ),
	] );

	load_theme_textdomain( 'sebastian-hagen', get_template_directory() . '/languages' );
} );

add_action( 'wp_enqueue_scripts', function () {
	$version = wp_get_theme()->get( 'Version' );

	wp_enqueue_style(
		'sebastian-hagen-style',
		get_stylesheet_uri(),
		[],
		$version
	);

	wp_enqueue_script(
		'sebastian-hagen-darkmode',
		get_theme_file_uri( 'assets/js/darkmode.js' ),
		[],
		$version,
		[ 'in_footer' => false, 'strategy' => 'defer' ]
	);

	// Slider nur auf Einzelbeitragsseiten (Posts)
	if ( is_singular( 'post' ) ) {
		wp_enqueue_script(
			'sebastian-hagen-slider',
			get_theme_file_uri( 'assets/js/slider.js' ),
			[],
			$version,
			[ 'in_footer' => true, 'strategy' => 'defer' ]
		);
	}
} );

// Früh im <head>: data-theme setzen, bevor CSS gerendert wird → verhindert Licht-zu-Dunkel-Flash
add_action( 'wp_head', function () {
	echo '<script>(function(){try{var t=localStorage.getItem("sh-theme");if(t){document.documentElement.setAttribute("data-theme",t);}}catch(e){}})();</script>';
}, 1 );

// Fallback: wenn kein Featured Image gesetzt, erstes <img> aus Post-Content als Thumbnail verwenden
add_filter( 'post_thumbnail_html', function ( $html, $post_id ) {
	if ( ! empty( $html ) ) {
		return $html;
	}
	$post = get_post( $post_id );
	if ( $post && preg_match( '/<img[^>]+src=[\"\']([^\"\']+)[\"\']/', $post->post_content, $m ) ) {
		return '<img src="' . esc_url( $m[1] ) . '" alt="" loading="lazy" />';
	}
	return $html;
}, 10, 2 );

// Block Pattern Kategorie registrieren
add_action( 'init', function () {
	register_block_pattern_category( 'sebastian-hagen', [
		'label'       => __( 'Sebastian Hagen', 'sebastian-hagen' ),
		'description' => __( 'Layouts für dieses Theme.', 'sebastian-hagen' ),
	] );
} );

function sebastian_hagen_get_next_project_link() {
	if ( ! is_singular( 'post' ) ) {
		return '';
	}

	$current_post = get_queried_object();

	if ( ! ( $current_post instanceof WP_Post ) ) {
		return '';
	}

	$project_ids = get_posts( [
		'post_type'              => 'post',
		'post_status'            => 'publish',
		'posts_per_page'         => -1,
		'orderby'                => [
			'menu_order' => 'ASC',
			'date'       => 'ASC',
			'ID'         => 'ASC',
		],
		'fields'                 => 'ids',
		'no_found_rows'          => true,
		'update_post_meta_cache' => false,
		'update_post_term_cache' => false,
	] );

	if ( empty( $project_ids ) ) {
		return '';
	}

	$current_index = array_search( $current_post->ID, $project_ids, true );

	if ( false === $current_index ) {
		return '';
	}

	$next_index   = ( $current_index + 1 ) % count( $project_ids );
	$next_post_id = $project_ids[ $next_index ];

	if ( (int) $next_post_id === (int) $current_post->ID ) {
		return '';
	}

	$next_title = get_the_title( $next_post_id );
	$next_url   = get_permalink( $next_post_id );

	if ( ! $next_url ) {
		return '';
	}

	return sprintf(
		'<a class="sh-next-project-link" href="%1$s" aria-label="%2$s">next project</a>',
		esc_url( $next_url ),
		esc_attr(
			$next_title
				? sprintf( __( 'Nächstes Projekt: %s', 'sebastian-hagen' ), $next_title )
				: __( 'Nächstes Projekt', 'sebastian-hagen' )
		)
	);
}

add_shortcode( 'sh_next_project', 'sebastian_hagen_get_next_project_link' );
