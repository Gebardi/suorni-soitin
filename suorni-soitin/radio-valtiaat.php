<?php
/* Pohjolan valtiaat (valtiaat/): Markuksen erillinen viikinkistrategiapeli, staattinen PWA lisäosan kansiossa (12.10).
   Samoin kuin Taajuus: lyhyt osoite https://suorni.fi/?valtiaat=1 ohjaa pelin omaan osoitteeseen. Peli ei käytä palvelimen rajapintoja, tallennus on selaimessa (localStorage). */
if ( ! defined( 'ABSPATH' ) ) { exit; }

function suorni_valtiaat_url() { return plugins_url( 'valtiaat/index.html', dirname( __FILE__ ) . '/suorni-soitin.php' ); }
add_action( 'template_redirect', function () {
	if ( ! isset( $_GET['valtiaat'] ) ) { return; }
	$q = isset( $_GET['src'] ) ? sanitize_key( wp_unslash( $_GET['src'] ) ) : '';
	wp_redirect( suorni_valtiaat_url() . ( '' !== $q ? '?src=' . $q : '' ), 302 );
	exit;
}, 1 );
/* Etusivun kortti (tyylit tulevat Taajuus-kortin yhteydessä: .rpeli) */
function suorni_valtiaat_html() {
	$u = esc_url( add_query_arg( array( 'valtiaat' => '1', 'src' => 'sivu' ), home_url( '/' ) ) );
	return '<section class="rpeli"><div class="rpi"><img src="' . esc_url( plugins_url( 'valtiaat/kuvake-192.png', dirname( __FILE__ ) . '/suorni-soitin.php' ) ) . '" alt="" width="56" height="56" loading="lazy"></div>'
		. '<div class="rpt"><b>⚔️ Pohjolan valtiaat – viikinkistrategiapeli</b><span>Rakenna kylästä valtakunta, kouluta joukkoja ja valloita Pohjola. Peli toimii selaimessa ja sen voi lisätä kotinäkymään omaksi sovelluksekseen.</span>'
		. '<a class="rpb" href="' . $u . '">Pelaa →</a></div></section>';
}
