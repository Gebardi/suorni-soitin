<?php
/* Pohjolan Valtiaat (valtiaat/): Markuksen erillinen viikinkistrategiapeli, staattinen PWA lisäosan kansiossa (12.10).
   Samoin kuin Taajuus: lyhyt osoite https://suorni.fi/?valtiaat=1 ohjaa pelin omaan osoitteeseen. Peli ei käytä palvelimen rajapintoja, tallennus on selaimessa (localStorage). */
if ( ! defined( 'ABSPATH' ) ) { exit; }

function suorni_valtiaat_url() { return plugins_url( 'valtiaat/index.html', dirname( __FILE__ ) . '/suorni-soitin.php' ); }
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
