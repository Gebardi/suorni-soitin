<?php
/* Pohjolan Valtiaat (valtiaat/): Markuksen erillinen viikinkistrategiapeli, staattinen PWA lisäosan kansiossa (12.10).
   Samoin kuin Taajuus: lyhyt osoite https://suorni.fi/?valtiaat=1 ohjaa pelin omaan osoitteeseen. Peli ei käytä palvelimen rajapintoja, tallennus on selaimessa (localStorage). */
if ( ! defined( 'ABSPATH' ) ) { exit; }

function suorni_valtiaat_url() {
	$u = wp_upload_dir( null, false );
	if ( ! empty( $u['basedir'] ) && file_exists( $u['basedir'] . '/pohjolan-valtiaat/index.html' ) ) { return trailingslashit( $u['baseurl'] ) . 'pohjolan-valtiaat/index.html'; }
	return plugins_url( 'valtiaat/index.html', dirname( __FILE__ ) . '/suorni-soitin.php' );
}
add_action( 'template_redirect', function () {
	if ( ! isset( $_GET['valtiaat'] ) && ! isset( $_GET['pohjolan-valtiaat'] ) ) { return; }
	$q = isset( $_GET['src'] ) ? sanitize_key( wp_unslash( $_GET['src'] ) ) : '';
	wp_redirect( suorni_valtiaat_url() . ( '' !== $q ? '?src=' . $q : '' ), 302 );
	exit;
}, 1 );
/* Siisti osoite https://suorni.fi/pohjolan-valtiaat/ (13.2): sivuston kestolinkit ovat tavalliset, joten luodaan oikea kansio sivuston juureen, jonka index.php ohjaa peliin.
   Kansio luodaan kerran per versio ylläpidossa; jos juuri ei ole kirjoitettavissa, käytetään lyhyttä osoitetta ?valtiaat=1. */
function suorni_valtiaat_dir() { return trailingslashit( ABSPATH ) . 'pohjolan-valtiaat'; }
function suorni_valtiaat_pretty() { return file_exists( suorni_valtiaat_dir() . '/index.html' ); }
add_action( 'admin_init', function () {
	if ( get_option( 'suorni_valtiaat_dir' ) === SUORNI_VER . '|' . suorni_valtiaat_url() ) { return; }
	$d = suorni_valtiaat_dir();
	$ok = ( is_dir( $d ) || @wp_mkdir_p( $d ) );
	if ( $ok ) {
		/* 13.3: staattinen HTML (palvelin esti kansion index.php:n); aiempi index.php poistetaan, koska se on tämän lisäosan oma tiedosto */
		if ( file_exists( $d . '/index.php' ) ) { @unlink( $d . '/index.php' ); }
		$u = esc_url( suorni_valtiaat_url() );
		$html = '<!DOCTYPE html><html lang="fi"><head><meta charset="utf-8"><title>Pohjolan Valtiaat</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=' . $u . '"><script>location.replace(' . wp_json_encode( suorni_valtiaat_url() ) . '+location.search+location.hash);</script></head><body><p><a href="' . $u . '">Avaa Pohjolan Valtiaat</a></p></body></html>';
		$ok = false !== @file_put_contents( $d . '/index.html', $html );
		@chmod( $d, 0755 ); @chmod( $d . '/index.html', 0644 );
		/* Kauniin osoitteen käyttö vain, jos palvelin oikeasti palauttaa sen (13.4) */
		$r = wp_remote_get( home_url( '/pohjolan-valtiaat/' ), array( 'timeout' => 6, 'redirection' => 0 ) );
		update_option( 'suorni_valtiaat_ok', ( ! is_wp_error( $r ) && 200 === (int) wp_remote_retrieve_response_code( $r ) ) ? '1' : '0', false );
	}
	update_option( 'suorni_valtiaat_dir', SUORNI_VER . '|' . suorni_valtiaat_url(), false );
} );
/* Etusivun kortti (tyylit tulevat Taajuus-kortin yhteydessä: .rpeli) */
function suorni_valtiaat_html() {
	$u = ( suorni_valtiaat_pretty() && '1' === (string) get_option( 'suorni_valtiaat_ok', '' ) ) ? esc_url( home_url( '/pohjolan-valtiaat/?src=sivu' ) ) : esc_url( add_query_arg( array( 'valtiaat' => '1', 'src' => 'sivu' ), home_url( '/' ) ) );
	return '<section class="rpeli"><div class="rpi"><img src="' . esc_url( plugins_url( 'valtiaat/kuvake-192.png', dirname( __FILE__ ) . '/suorni-soitin.php' ) ) . '" alt="" width="56" height="56" loading="lazy"></div>'
		. '<div class="rpt"><b>⚔️ Pohjolan Valtiaat – viikinkistrategiapeli</b><span>Rakenna kylästä valtakunta, kouluta joukkoja ja valloita Pohjola. Peli toimii selaimessa ja sen voi lisätä kotinäkymään omaksi sovelluksekseen.</span>'
		. '<a class="rpb" href="' . $u . '">Pelaa →</a></div></section>';
}

/* ---------- Pelin haku GitHubista (13.5) ----------
   Peli haetaan julkisesta repostosta (oletus Gebardi/pohjolan-valtiaat-paivitys, haara main): paivitys.json listaa tiedostot ja niiden SHA-256-tiivisteet.
   Muuttuneet tiedostot ladataan wp-content/uploads/pohjolan-valtiaat/-kansioon, tiiviste tarkistetaan ennen tallennusta. Kunnes haku on onnistunut, käytetään lisäosan mukana tullutta kopiota. */
function suorni_valtiaat_base() { $u = wp_upload_dir( null, false ); return $u['basedir'] . '/pohjolan-valtiaat'; }
function suorni_valtiaat_repo() {
	$r = (string) get_option( 'suorni_valtiaat_repo', 'Gebardi/pohjolan-valtiaat-paivitys' );
	return preg_match( '#^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$#', $r ) ? $r : 'Gebardi/pohjolan-valtiaat-paivitys';
}
function suorni_valtiaat_okname( $n ) {
	return is_string( $n ) && preg_match( '#^[A-Za-z0-9_][A-Za-z0-9_./-]{0,120}$#', $n ) && false === strpos( $n, '..' ) && false === strpos( $n, '//' )
		&& preg_match( '/\.(html|js|json|css|webmanifest|webp|jpg|jpeg|png|svg|mp3|mp4|woff2|txt)$/i', $n );
}
function suorni_valtiaat_sync( $budget = 40 ) {
	$t0 = time();
	if ( get_transient( 'suorni_valtiaat_lock' ) ) { return 'kesken'; }
	set_transient( 'suorni_valtiaat_lock', 1, 120 );
	$res = suorni_valtiaat_sync_run( $t0, $budget );
	delete_transient( 'suorni_valtiaat_lock' );
	update_option( 'suorni_valtiaat_syncres', wp_date( 'j.n. H:i' ) . ' ' . $res, false );
	return $res;
}
function suorni_valtiaat_sync_run( $t0, $budget ) {
	$raw = 'https://raw.githubusercontent.com/' . suorni_valtiaat_repo() . '/main/';
	$r = wp_remote_get( $raw . 'paivitys.json?t=' . time(), array( 'timeout' => 15 ) );
	if ( is_wp_error( $r ) || 200 !== (int) wp_remote_retrieve_response_code( $r ) ) { return 'päivitystietoa ei saatu'; }
	$m = json_decode( (string) wp_remote_retrieve_body( $r ), true );
	if ( ! is_array( $m ) || empty( $m['tiedostot'] ) || ! is_array( $m['tiedostot'] ) || count( $m['tiedostot'] ) > 600 ) { return 'päivitystieto virheellinen'; }
	$base = suorni_valtiaat_base();
	if ( ! is_dir( $base ) && ! wp_mkdir_p( $base ) ) { return 'kansiota ei voi luoda'; }
	$have = get_option( 'suorni_valtiaat_man', array() );
	$have = is_array( $have ) ? $have : array();
	$want = array();
	foreach ( $m['tiedostot'] as $f ) {
		if ( is_array( $f ) && 2 === count( $f ) && suorni_valtiaat_okname( $f[0] ) && preg_match( '/^[a-f0-9]{64}$/', (string) $f[1] ) ) { $want[ $f[0] ] = $f[1]; }
	}
	if ( ! isset( $want['index.html'] ) ) { return 'index.html puuttuu päivityksestä'; }
	$todo = array();
	foreach ( $want as $n => $h ) { if ( ! isset( $have[ $n ] ) || $have[ $n ] !== $h || ! file_exists( $base . '/' . $n ) ) { $todo[] = $n; } }
	/* sivu ja skriptit viimeisenä, jotta kuvat ovat jo paikallaan kun uusi sivu otetaan käyttöön */
	usort( $todo, function ( $a, $b ) { $x = (int) preg_match( '/\.(html|js|json|css)$/', $a ); $y = (int) preg_match( '/\.(html|js|json|css)$/', $b ); return $x === $y ? strcmp( $a, $b ) : $x - $y; } );
	$done = 0;
	foreach ( $todo as $n ) {
		if ( time() - $t0 > $budget ) { break; }
		$url = ! empty( $m['suora'] ) ? $raw . $n : $raw . 't/' . $want[ $n ];
		$tmp = wp_tempnam( $n );
		$d = wp_remote_get( str_replace( ' ', '%20', $url ), array( 'timeout' => 30, 'stream' => true, 'filename' => $tmp, 'limit_response_size' => 60 * MB_IN_BYTES ) );
		if ( is_wp_error( $d ) || 200 !== (int) wp_remote_retrieve_response_code( $d ) || hash_file( 'sha256', $tmp ) !== $want[ $n ] ) { @unlink( $tmp ); continue; }
		$dest = $base . '/' . $n;
		wp_mkdir_p( dirname( $dest ) );
		if ( @rename( $tmp, $dest ) || ( @copy( $tmp, $dest ) && @unlink( $tmp ) ) ) { @chmod( $dest, 0644 ); $have[ $n ] = $want[ $n ]; $done++; } else { @unlink( $tmp ); }
	}
	/* poistetut tiedostot pois (vain ne, jotka itse olemme aiemmin tuoneet) */
	foreach ( $have as $n => $h ) { if ( ! isset( $want[ $n ] ) ) { @unlink( $base . '/' . $n ); unset( $have[ $n ] ); } }
	update_option( 'suorni_valtiaat_man', $have, false );
	$left = count( $todo ) - $done;
	if ( 0 === $left ) {
		if ( ! file_exists( $base . '/.htaccess' ) ) { @file_put_contents( $base . '/.htaccess', "DirectoryIndex index.html\nAddType application/manifest+json .webmanifest\nAddType image/webp .webp\nAddType video/mp4 .mp4\nAddType audio/mpeg .mp3\nAddType font/woff2 .woff2\n<IfModule mod_headers.c>\n<FilesMatch \"\\.(html|js|json|webmanifest)$\">\nHeader set Cache-Control \"no-cache\"\n</FilesMatch>\n</IfModule>\n" ); }
		delete_option( 'suorni_valtiaat_dir' );
		update_option( 'suorni_valtiaat_ver', (int) ( isset( $m['versio'] ) ? $m['versio'] : 0 ), false );
		return 'ajan tasalla, versio ' . (int) ( isset( $m['versio'] ) ? $m['versio'] : 0 ) . ( $done ? ', ladattu ' . $done . ' tiedostoa' : '' );
	}
	return 'kesken: ' . $left . ' tiedostoa jäljellä (ladattu ' . $done . ')';
}
add_action( 'suorni_valtiaat_cron', function () { suorni_valtiaat_sync( 50 ); } );
add_action( 'init', function () { if ( ! wp_next_scheduled( 'suorni_valtiaat_cron' ) ) { wp_schedule_event( time() + 300, 'hourly', 'suorni_valtiaat_cron' ); } } );
/* Ylläpitäjä voi hakea heti: /wp-admin/?suorni_vs=1 (tulos näkyy optiossa suorni_valtiaat_syncres ja REST-osoitteessa /suorni/v1/valtiaat) */
add_action( 'admin_init', function () {
	if ( isset( $_GET['suorni_vs'] ) && current_user_can( 'manage_options' ) ) { suorni_valtiaat_sync( 40 ); }
} );
add_action( 'rest_api_init', function () {
	register_rest_route( 'suorni/v1', '/valtiaat', array( 'methods' => 'GET', 'callback' => function () {
		return suorni_json( array( 'repo' => suorni_valtiaat_repo(), 'ver' => (int) get_option( 'suorni_valtiaat_ver', 0 ), 'res' => (string) get_option( 'suorni_valtiaat_syncres', '' ), 'url' => suorni_valtiaat_url() ) );
	}, 'permission_callback' => 'suorni_can' ) );
} );
