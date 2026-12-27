<?php
/* Kallo edellä (13.13): Markuksen viikinkien kimpoilupeli, staattinen selainpeli. Toimii samoin kuin Pohjolan Valtiaat (radio-valtiaat.php):
   peli haetaan tunnin välein GitHubista kansioon wp-content/uploads/kallo-edella/, ja osoite on https://suorni.fi/kallo-edella/ (varalla ?kallo=1).
   Lähde on tämän saman repon kansio kallo/ (haara main), jossa paivitys.json listaa tiedostot ja niiden SHA-256-tiivisteet. Peli ei käytä palvelimen rajapintoja, tallennus on selaimessa.
   Linkit ja kortti näkyvät vasta, kun peli on haettu kokonaan. */
if ( ! defined( 'ABSPATH' ) ) { exit; }

define( 'SUORNI_KALLO_SRC', 'Gebardi/suorni-soitin' );
function suorni_kallo_base() { $u = wp_upload_dir( null, false ); return $u['basedir'] . '/kallo-edella'; }
function suorni_kallo_url() { $u = wp_upload_dir( null, false ); return trailingslashit( $u['baseurl'] ) . 'kallo-edella/index.html'; }
function suorni_kallo_ready() { return (int) get_option( 'suorni_kallo_ver', 0 ) > 0 && file_exists( suorni_kallo_base() . '/index.html' ); }
function suorni_kallo_link() { return '1' === (string) get_option( 'suorni_kallo_ok', '' ) ? home_url( '/kallo-edella/' ) : add_query_arg( 'kallo', '1', home_url( '/' ) ); }
add_action( 'template_redirect', function () {
	if ( ! isset( $_GET['kallo'] ) || ! suorni_kallo_ready() ) { return; }
	wp_redirect( suorni_kallo_url(), 302 );
	exit;
}, 1 );

/* Kaunis osoite: kansio sivuston juureen, jonka index.html ohjaa peliin. Käytetään vain, jos palvelin oikeasti palauttaa sen. */
function suorni_kallo_pretty_make() {
	$d = trailingslashit( ABSPATH ) . 'kallo-edella';
	if ( ! is_dir( $d ) && ! @wp_mkdir_p( $d ) ) { update_option( 'suorni_kallo_ok', '0', false ); return; }
	$u    = esc_url( suorni_kallo_url() );
	$html = '<!DOCTYPE html><html lang="fi"><head><meta charset="utf-8"><title>Kallo edellä</title><meta property="og:title" content="Kallo edellä"><meta property="og:description" content="Laiva sinkoaa viikinkejä pää edellä hirviöitä päin. Suomenkielinen selainpeli."><meta property="og:image" content="' . esc_url( str_replace( 'index.html', 'jako.jpg', suorni_kallo_url() ) ) . '"><meta http-equiv="refresh" content="0;url=' . $u . '"><script>location.replace(' . wp_json_encode( suorni_kallo_url() ) . '+location.search+location.hash);</script></head><body><p><a href="' . $u . '">Avaa Kallo edellä</a></p></body></html>';
	if ( false === @file_put_contents( $d . '/index.html', $html ) ) { update_option( 'suorni_kallo_ok', '0', false ); return; }
	@chmod( $d, 0755 ); @chmod( $d . '/index.html', 0644 );
	$r = wp_remote_get( home_url( '/kallo-edella/' ), array( 'timeout' => 6, 'redirection' => 0 ) );
	update_option( 'suorni_kallo_ok', ( ! is_wp_error( $r ) && 200 === (int) wp_remote_retrieve_response_code( $r ) ) ? '1' : '0', false );
}

/* Kauppojen ja AdMobin vaatimat sivut oikeina tiedostoina, koska palvelin ei ohjaa .txt-osoitteita WordPressille: /app-ads.txt ja /kallo-edella/tietosuoja/.
   Tehdään kerran jokaisen lisäosan version jälkeen. Olemassa olevasta app-ads.txt:stä ei poisteta mitään, puuttuva rivi vain lisätään. */
define( 'SUORNI_KALLO_ADS', 'google.com, pub-4634959300222475, DIRECT, f08c47fec0942fa0' );
function suorni_kallo_sivut() {
	$root = trailingslashit( ABSPATH );
	$f    = $root . 'app-ads.txt';
	$old  = file_exists( $f ) ? @file_get_contents( $f ) : '';
	$ok   = false !== $old;
	if ( $ok && false === strpos( $old, 'pub-4634959300222475' ) ) {
		$ok = false !== @file_put_contents( $f, ( '' === trim( $old ) ? '' : rtrim( $old ) . "\n" ) . SUORNI_KALLO_ADS . "\n" );
	}
	$d = $root . 'kallo-edella/tietosuoja';
	return ( is_dir( $d ) || @wp_mkdir_p( $d ) ) && @copy( plugin_dir_path( __FILE__ ) . 'kallo-tietosuoja.html', $d . '/index.html' ) && $ok;
}
add_action( 'init', function () {
	if ( SUORNI_VER === (string) get_option( 'suorni_kallo_sivut', '' ) || get_transient( 'suorni_kallo_sivut_odota' ) ) { return; }
	set_transient( 'suorni_kallo_sivut_odota', 1, 600 );
	if ( suorni_kallo_sivut() ) { update_option( 'suorni_kallo_sivut', SUORNI_VER ); }
} );

function suorni_kallo_sync( $budget = 40 ) {
	if ( get_transient( 'suorni_kallo_lock' ) ) { return 'kesken'; }
	set_transient( 'suorni_kallo_lock', 1, 120 );
	$res = suorni_kallo_sync_run( time(), $budget );
	delete_transient( 'suorni_kallo_lock' );
	update_option( 'suorni_kallo_res', wp_date( 'j.n. H:i' ) . ' ' . $res, false );
	return $res;
}
function suorni_kallo_sync_run( $t0, $budget ) {
	/* Kaikki tiedostot saman commitin kautta, jotta ne ovat samaa versiota */
	$ap = wp_remote_get( 'https://api.github.com/repos/' . SUORNI_KALLO_SRC . '/commits/main', array( 'timeout' => 10, 'headers' => array( 'Accept' => 'application/vnd.github+json', 'User-Agent' => 'SuorniRadio' ) ) );
	$aj = ( ! is_wp_error( $ap ) && 200 === (int) wp_remote_retrieve_response_code( $ap ) ) ? json_decode( (string) wp_remote_retrieve_body( $ap ), true ) : null;
	$ref = ( is_array( $aj ) && isset( $aj['sha'] ) && preg_match( '/^[a-f0-9]{40}$/', (string) $aj['sha'] ) ) ? $aj['sha'] : 'main';
	$raw = 'https://raw.githubusercontent.com/' . SUORNI_KALLO_SRC . '/' . $ref . '/kallo/';
	$r = wp_remote_get( $raw . 'paivitys.json', array( 'timeout' => 15 ) );
	if ( is_wp_error( $r ) || 200 !== (int) wp_remote_retrieve_response_code( $r ) ) { return 'päivitystietoa ei saatu'; }
	$m = json_decode( (string) wp_remote_retrieve_body( $r ), true );
	if ( ! is_array( $m ) || empty( $m['versio'] ) || empty( $m['tiedostot'] ) || ! is_array( $m['tiedostot'] ) || count( $m['tiedostot'] ) > 300 ) { return 'päivitystieto virheellinen'; }
	$want = array();
	foreach ( $m['tiedostot'] as $f ) {
		if ( is_array( $f ) && 2 === count( $f ) && suorni_valtiaat_okname( $f[0] ) && preg_match( '/^[a-f0-9]{64}$/', (string) $f[1] ) ) { $want[ $f[0] ] = $f[1]; }
	}
	if ( ! isset( $want['index.html'] ) || count( $want ) !== count( $m['tiedostot'] ) ) { return 'päivityksen tiedostolista virheellinen'; }
	$base = suorni_kallo_base();
	if ( ! is_dir( $base ) && ! wp_mkdir_p( $base ) ) { return 'kansiota ei voi luoda'; }
	$have = get_option( 'suorni_kallo_man', array() );
	$have = is_array( $have ) ? $have : array();
	$todo = array();
	foreach ( $want as $n => $h ) { if ( ! isset( $have[ $n ] ) || $have[ $n ] !== $h || ! file_exists( $base . '/' . $n ) ) { $todo[] = $n; } }
	/* Kuvat ja äänet ensin, sitten skriptit ja tyylit, viimeisenä index.html */
	$rank = function ( $n ) { return 'index.html' === $n ? 3 : ( preg_match( '/\.(js|css|webmanifest)$/', $n ) ? 2 : 1 ); };
	usort( $todo, function ( $a, $b ) use ( $rank ) { $x = $rank( $a ) - $rank( $b ); return $x ? $x : strcmp( $a, $b ); } );
	$done = 0; $bad = '';
	foreach ( $todo as $n ) {
		/* Koodi vaihtuu vasta, kun kaikki kuvat ja äänet ovat perillä */
		if ( time() - $t0 > $budget || ( '' !== $bad && $rank( $n ) > 1 ) ) { break; }
		if ( ! function_exists( 'wp_tempnam' ) ) { require_once ABSPATH . 'wp-admin/includes/file.php'; }
		$tmp = wp_tempnam( $n );
		$d = wp_remote_get( $raw . $n, array( 'timeout' => 30, 'stream' => true, 'filename' => $tmp, 'limit_response_size' => 20 * MB_IN_BYTES ) );
		if ( is_wp_error( $d ) || 200 !== (int) wp_remote_retrieve_response_code( $d ) || hash_file( 'sha256', $tmp ) !== $want[ $n ] ) { @unlink( $tmp ); $bad = $n; continue; }
		$dest = $base . '/' . $n;
		wp_mkdir_p( dirname( $dest ) );
		if ( @rename( $tmp, $dest ) || ( @copy( $tmp, $dest ) && @unlink( $tmp ) ) ) { @chmod( $dest, 0644 ); $have[ $n ] = $want[ $n ]; $done++; } else { @unlink( $tmp ); $bad = $n; }
	}
	$left = count( $todo ) - $done;
	if ( 0 === $left ) {
		/* poistetut pois: vain tiedostot, jotka tämä haku on itse tuonut */
		foreach ( $have as $n => $h ) { if ( ! isset( $want[ $n ] ) && suorni_valtiaat_okname( $n ) ) { @unlink( $base . '/' . $n ); unset( $have[ $n ] ); } }
	}
	update_option( 'suorni_kallo_man', $have, false );
	if ( $left ) {
		if ( ! wp_next_scheduled( 'suorni_kallo_retry' ) ) { wp_schedule_single_event( time() + ( '' === $bad ? 60 : 600 ), 'suorni_kallo_retry' ); }
		return 'kesken: ' . $left . ' tiedostoa jäljellä (ladattu ' . $done . ')' . ( '' !== $bad ? ', ei onnistunut: ' . $bad : '' );
	}
	if ( ! file_exists( $base . '/.htaccess' ) ) { @file_put_contents( $base . '/.htaccess', "DirectoryIndex index.html\nAddType application/manifest+json .webmanifest\nAddType image/webp .webp\nAddType audio/mpeg .mp3\nAddType font/woff2 .woff2\n<IfModule mod_headers.c>\n<FilesMatch \"\\.(html|js|css|json|webmanifest)$\">\nHeader set Cache-Control \"no-cache\"\n</FilesMatch>\n</IfModule>\n" ); }
	update_option( 'suorni_kallo_ver', (int) $m['versio'], false );
	if ( $done || '1' !== (string) get_option( 'suorni_kallo_ok', '' ) ) { suorni_kallo_pretty_make(); }
	return 'ajan tasalla, versio ' . (int) $m['versio'] . ( $done ? ', ladattu ' . $done . ' tiedostoa' : '' );
}
add_action( 'suorni_kallo_cron', function () { suorni_kallo_sync( 50 ); } );
add_action( 'suorni_kallo_retry', function () { suorni_kallo_sync( 50 ); } );
add_action( 'init', function () { if ( ! wp_next_scheduled( 'suorni_kallo_cron' ) ) { wp_schedule_event( time() + 30, 'hourly', 'suorni_kallo_cron' ); } } );

/* Ylläpitosivu: Asetukset > Kallo edellä */
add_action( 'admin_menu', function () {
	add_options_page( 'Kallo edellä', 'Kallo edellä', 'manage_options', 'suorni-kallo', function () {
		if ( ! current_user_can( 'manage_options' ) ) { return; }
		$msg = '';
		if ( isset( $_POST['suorni_kallo_now'] ) && check_admin_referer( 'suorni_kallo_now' ) ) { $msg = suorni_kallo_sync( 40 ); }
		$ver = (int) get_option( 'suorni_kallo_ver', 0 );
		echo '<div class="wrap"><h1>Kallo edellä</h1>';
		if ( '' !== $msg ) { echo '<div class="notice notice-info"><p>' . esc_html( $msg ) . '</p></div>'; }
		echo '<p>Asennettu pelin versio: <b>' . ( $ver ? (int) $ver : 'ei vielä haettu' ) . '</b><br>Viimeisin haku: ' . esc_html( (string) get_option( 'suorni_kallo_res', '–' ) ) . '<br>Haku tapahtuu tunnin välein.<br>Osoite: <a href="' . esc_url( suorni_kallo_link() ) . '" target="_blank" rel="noopener">' . esc_html( suorni_kallo_link() ) . '</a></p>';
		echo '<form method="post">'; wp_nonce_field( 'suorni_kallo_now' ); echo '<p><button class="button button-primary" name="suorni_kallo_now" value="1">Hae pelin uusin versio nyt</button></p></form></div>';
	} );
} );
