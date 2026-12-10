<?php
/* Toivekappaleet: kuuntelija toivoo kappaleen kirjastosta, ohjaamo hyväksyy (tai automaattinen), radio soittaa sen seuraavien joukossa. */
if ( ! defined( 'ABSPATH' ) ) { exit; }

function suorni_reqcfg() {
	$c = get_option( 'suorni_reqcfg', array() );
	return array( 'on' => ! isset( $c['on'] ) || ! empty( $c['on'] ), 'auto' => ! isset( $c['auto'] ) || ! empty( $c['auto'] ) );
}
function suorni_reqs() { $r = get_option( 'suorni_reqs', array() ); return is_array( $r ) ? $r : array(); }
function suorni_reqs_save( $r ) { update_option( 'suorni_reqs', array_slice( array_values( $r ), -60 ), false ); }
function suorni_req_tracks() {
	$excl = suorni_radio_excl();
	$out  = array();
	$src = ( '' === suorni_ch_cur() ) ? suorni_view( suorni_tracks(), '' ) : suorni_ch_tracks( suorni_ch_cur() );
	foreach ( $src as $t ) {
		if ( $t['dur'] > 0 && empty( $t['ad'] ) && empty( $t['ann'] ) && ! in_array( (int) $t['id'], $excl, true ) ) { $out[] = array( 'id' => (int) $t['id'], 't' => suorni_nosuno( $t['title'] ), 'a' => suorni_nosuno( $t['artist'] ) ); }
	}
	usort( $out, function ( $x, $y ) { return strcasecmp( $x['a'] . ' ' . $x['t'], $y['a'] . ' ' . $y['t'] ); } );
	return $out;
}
function suorni_reqlist_get( $req ) {
	$c = suorni_reqcfg();
	if ( ! $c['on'] || ! suorni_radio_on() ) { return suorni_json( array( 'on' => false ) ); }
	suorni_ch_set( suorni_ch_clean( $req->get_param( 'ch' ) ) );
	$l = get_transient( 'suorni_reqlist' . suorni_ch_sfx() );
	if ( ! is_array( $l ) ) { $l = suorni_req_tracks(); set_transient( 'suorni_reqlist' . suorni_ch_sfx(), $l, 5 * MINUTE_IN_SECONDS ); }
	$act = 0;
	foreach ( suorni_reqs() as $r ) { if ( in_array( $r['st'], array( 'pending', 'ok' ), true ) ) { $act++; } }
	return suorni_json( array( 'on' => true, 'tracks' => $l, 'waiting' => $act ) );
}
function suorni_req_post( $req ) {
	$c = suorni_reqcfg();
	if ( ! $c['on'] || ! suorni_radio_on() ) { return new WP_Error( 'suorni_off', 'Toiveet eivät ole käytössä.', array( 'status' => 403 ) ); }
	if ( function_exists( 'suorni_ev_note' ) ) { suorni_ev_note( 'req' ); }
	if ( '' !== (string) $req->get_param( 'hp' ) ) { return suorni_json( array( 'ok' => true, 'message' => 'Kiitos!' ) ); }
	$h = suorni_comm_vhash();
	if ( get_transient( 'suorni_rq_' . $h ) ) { return new WP_Error( 'suorni_rate', 'Voit toivoa yhden kappaleen kymmenessä minuutissa.', array( 'status' => 429 ) ); }
	suorni_ch_set( suorni_ch_clean( $req->get_param( 'ch' ) ) );
	$tid = absint( $req->get_param( 'id' ) );
	$ok  = false; $title = '';
	foreach ( suorni_req_tracks() as $t ) { if ( $t['id'] === $tid ) { $ok = true; $title = $t['t']; break; } }
	if ( ! $ok ) { return new WP_Error( 'suorni_nf', 'Kappaletta ei löydy.', array( 'status' => 404 ) ); }
	$r = suorni_reqs();
	$act = 0;
	foreach ( $r as $x ) {
		if ( in_array( $x['st'], array( 'pending', 'ok' ), true ) ) { $act++; if ( (int) $x['tid'] === $tid ) { return new WP_Error( 'suorni_dup', 'Tämä kappale on jo toivottu ja odottaa vuoroaan.', array( 'status' => 409 ) ); } }
	}
	if ( $act >= 8 ) { return new WP_Error( 'suorni_full', 'Toivejono on täynnä, yritä hetken kuluttua.', array( 'status' => 429 ) ); }
	$name = function_exists( 'suorni_comm_clean' ) ? suorni_comm_clean( (string) $req->get_param( 'name' ), 20 ) : '';
	if ( '' === $name ) { $name = 'Kuuntelija'; }
	$n = 1;
	foreach ( $r as $x ) { $n = max( $n, (int) $x['n'] + 1 ); }
	$r[] = array( 'ch' => suorni_ch_cur(), 'n' => $n, 'tid' => $tid, 'name' => $name, 'at' => time(), 'st' => $c['auto'] ? 'ok' : 'pending', 'ann' => 0, 'pat' => 0 );
	suorni_reqs_save( $r );
	set_transient( 'suorni_rq_' . $h, 1, 10 * MINUTE_IN_SECONDS );
	if ( $c['auto'] ) { suorni_req_replan(); }
	return suorni_json( array( 'ok' => true, 'message' => $c['auto'] ? 'Toive otettu vastaan! Kappale soi pian: ' . $title : 'Toive lähetetty! Se soi, kun se on hyväksytty: ' . $title ) );
}
/* Soittovalinta: vanhin hyväksytty toive. 12.8: toive soi seuraavaksi, vaikka kappale ei kuuluisi nykyisen ohjelman valikoimaan, eikä tasalle sovitus siirrä sitä. */
function suorni_req_lib() {
	$out = array();
	$src = ( '' === suorni_ch_cur() ) ? suorni_view( suorni_tracks(), '' ) : suorni_ch_tracks( suorni_ch_cur() );
	foreach ( $src as $t ) { $out[ (int) $t['id'] ] = $t; }
	return $out;
}
function suorni_req_pick( $by, $fit = null ) {
	$r = suorni_reqs();
	$lib = null; $excl = null;
	foreach ( $r as $x ) {
		if ( 'ok' === $x['st'] && ( isset( $x['ch'] ) ? $x['ch'] : '' ) === suorni_ch_cur() && time() - (int) $x['at'] < 6 * HOUR_IN_SECONDS ) {
			$tid = (int) $x['tid'];
			if ( isset( $by[ $tid ] ) ) { return $by[ $tid ]; }
			if ( null === $lib ) { $lib = suorni_req_lib(); $excl = suorni_radio_excl(); }
			if ( isset( $lib[ $tid ] ) && $lib[ $tid ]['dur'] > 0 && empty( $lib[ $tid ]['ad'] ) && empty( $lib[ $tid ]['ann'] ) && ! in_array( $tid, $excl, true ) ) { return $lib[ $tid ]; }
		}
	}
	return null;
}
/* Toiveen jälkeen suunnitellaan jono uudelleen, jotta toive soi heti nykyisen kappaleen jälkeen (12.8) */
function suorni_req_replan() {
	if ( ! function_exists( 'suorni_radio_log_trim_one' ) ) { return; }
	$dropped = suorni_radio_log_trim_one();
	if ( ! is_array( $dropped ) || ! $dropped ) { return; }
	$ids = array();
	foreach ( $dropped as $it ) { if ( isset( $it['type'] ) && 'track' === $it['type'] && isset( $it['id'] ) ) { $ids[ (int) $it['id'] ] = 1; } }
	if ( ! $ids ) { return; }
	/* Jonoon ehtinyt toive oli jo merkitty soitetuksi: palautetaan odottamaan, jos sen kohta pudotettiin */
	$r = suorni_reqs(); $ch = false;
	foreach ( $r as $i => $x ) {
		if ( 'played' === $x['st'] && ( isset( $x['ch'] ) ? $x['ch'] : '' ) === suorni_ch_cur() && isset( $ids[ (int) $x['tid'] ] ) && time() - (int) $x['pat'] < 3600 ) { $r[ $i ]['st'] = 'ok'; $r[ $i ]['pat'] = 0; $ch = true; }
	}
	if ( $ch ) { suorni_reqs_save( $r ); }
}
/* ---------- Toive chatista (11.7): "toivon kappaleen X" -> toive jonoon ---------- */
function suorni_req_norm( $s ) {
	$s = mb_strtolower( (string) $s );
	$s = preg_replace( '/[^\p{L}\p{N}]+/u', ' ', $s );
	return trim( preg_replace( '/\s+/u', ' ', $s ) );
}
function suorni_req_from_chat( $name, $msg ) {
	$c = suorni_reqcfg();
	if ( ! $c['on'] || ! suorni_radio_on() ) { return; }
	$mn = suorni_req_norm( $msg );
	if ( ! preg_match( '/(toiv|soita|soitat|soittai|soitto|laita|pistä|pista|haluan kuul|haluaisin kuul|haluisin kuul|saisko|saisiko|voisitko|voitko|pyyd)/u', $mn ) ) { return; }
	$list = get_transient( 'suorni_reqlist' . suorni_ch_sfx() );
	if ( ! is_array( $list ) ) { $list = suorni_req_tracks(); set_transient( 'suorni_reqlist' . suorni_ch_sfx(), $list, 5 * MINUTE_IN_SECONDS ); }
	$hay = ' ' . $mn . ' ';
	$mt  = array_flip( preg_split( '/\s+/u', $mn, -1, PREG_SPLIT_NO_EMPTY ) );
	$best = null; $bs = 0; $tie = false;
	foreach ( $list as $t ) {
		$tn = suorni_req_norm( $t['t'] );
		if ( mb_strlen( $tn ) < 3 ) { continue; }
		$an = suorni_req_norm( $t['a'] );
		$art = ( '' !== $an && false !== strpos( $hay, ' ' . $an . ' ' ) ) ? 5 : 0;
		if ( false !== strpos( $hay, ' ' . $tn . ' ' ) ) { $sc = 100 + mb_strlen( $tn ) + $art; }
		else {
			/* Väljä tunnistus: vähintään 80 % nimen sanoista (ja vähintään kaksi sanaa) löytyy viestistä, tai taivutettu alku (5 merkkiä) */
			$tw = preg_split( '/\s+/u', $tn, -1, PREG_SPLIT_NO_EMPTY );
			if ( count( $tw ) < 2 ) { continue; }
			$hit = 0;
			foreach ( $tw as $w ) {
				if ( isset( $mt[ $w ] ) ) { $hit++; continue; }
				if ( mb_strlen( $w ) >= 5 ) { $pre = mb_substr( $w, 0, 5 ); foreach ( $mt as $k => $_ ) { if ( 0 === mb_strpos( (string) $k, $pre ) ) { $hit++; break; } } }
			}
			if ( $hit / count( $tw ) < 0.8 ) { continue; }
			$sc = 50 + $hit * 5 + $art;
		}
		if ( $sc > $bs ) { $best = $t; $bs = $sc; $tie = false; } elseif ( $sc === $bs && $best && $t['id'] !== $best['id'] ) { $tie = true; }
	}
	if ( ! $best || $tie ) {
		/* Selkeä toive mutta kappaletta ei tunnistettu: neuvotaan (kerran 2 min välein per kävijä) */
		if ( preg_match( '/(toiv|soita |soitatko)/u', $mn . ' ' ) && ! get_transient( 'suorni_rqh_' . suorni_comm_vhash() ) ) {
			set_transient( 'suorni_rqh_' . suorni_comm_vhash(), 1, 2 * MINUTE_IN_SECONDS );
			suorni_chat_add( 'Suorni', $tie ? 'Tuohon sopi useampi kappale. Kirjoita toive muodossa: toivon kappaleen "nimi" tai valitse se Toive-listasta.' : 'En löytänyt tuota kappaletta radion kirjastosta (soitamme vain omaa musiikkiamme). Kirjoita kappaleen nimi tarkasti, esim. toivon kappaleen "nimi", tai valitse se Toive-listasta.', true );
		}
		return;
	}
	$h = suorni_comm_vhash();
	if ( get_transient( 'suorni_rq_' . $h ) ) { suorni_chat_add( 'Suorni', 'Voit toivoa yhden kappaleen kymmenessä minuutissa.', true ); return; }
	$tid = (int) $best['id'];
	$r = suorni_reqs(); $act = 0; $n = 1;
	foreach ( $r as $x ) {
		$n = max( $n, (int) $x['n'] + 1 );
		if ( in_array( $x['st'], array( 'pending', 'ok' ), true ) ) { $act++; if ( (int) $x['tid'] === $tid ) { suorni_chat_add( 'Suorni', 'Kappale "' . $best['t'] . '" on jo toivottu ja odottaa vuoroaan.', true ); return; } }
	}
	if ( $act >= 8 ) { suorni_chat_add( 'Suorni', 'Toivejono on täynnä, yritä hetken kuluttua.', true ); return; }
	$nm = function_exists( 'suorni_comm_clean' ) ? suorni_comm_clean( (string) $name, 20 ) : (string) $name;
	if ( '' === $nm ) { $nm = 'Kuuntelija'; }
	$r[] = array( 'ch' => suorni_ch_cur(), 'n' => $n, 'tid' => $tid, 'name' => $nm, 'at' => time(), 'st' => $c['auto'] ? 'ok' : 'pending', 'ann' => 0, 'pat' => 0 );
	suorni_reqs_save( $r );
	set_transient( 'suorni_rq_' . $h, 1, 10 * MINUTE_IN_SECONDS );
	if ( $c['auto'] ) { suorni_req_replan(); }
	suorni_chat_add( 'Suorni', $c['auto'] ? '🎵 Toive otettu: ' . $best['t'] . ' soi heti seuraavaksi!' : '🎵 Toive lähetetty: ' . $best['t'] . '. Se soi, kun se on hyväksytty.', true );
}
function suorni_req_mark_played( $tid ) {
	$r = suorni_reqs(); $ch = false;
	foreach ( $r as $i => $x ) {
		if ( 'ok' === $x['st'] && ( isset( $x['ch'] ) ? $x['ch'] : '' ) === suorni_ch_cur() && (int) $x['tid'] === (int) $tid ) { $r[ $i ]['st'] = 'played'; $r[ $i ]['pat'] = time(); $ch = true; break; }
	}
	if ( $ch ) { suorni_reqs_save( $r ); }
}
/* Juontajalle maininta toiveesta (kerran per toive) */
function suorni_req_facts() {
	$r = suorni_reqs(); $out = array(); $ch = false;
	$names = array();
	foreach ( suorni_req_tracks() as $t ) { $names[ $t['id'] ] = $t; }
	foreach ( $r as $i => $x ) {
		if ( 'ok' !== $x['st'] || ( isset( $x['ch'] ) ? $x['ch'] : '' ) !== suorni_ch_cur() || ! empty( $x['ann'] ) || ! isset( $names[ $x['tid'] ] ) || count( $out ) >= 2 ) { continue; }
		$t = $names[ $x['tid'] ];
		$r[ $i ]['ann'] = 1; $ch = true;
		$out[] = array( 'fact' => 'Kuuntelija "' . $x['name'] . '" toivoi kappaleen "' . $t['t'] . '" (esittäjä ' . $t['a'] . '). Mainitse lyhyesti ja lämpimästi, että toive soi pian, ja kerro toivojan nimimerkki.', 'plain' => 'Kuuntelija ' . $x['name'] . ' toivoi kappaleen ' . $t['t'] . ', esittäjä ' . $t['a'] . '. Toive soi pian.' );
	}
	if ( $ch ) { suorni_reqs_save( $r ); }
	return $out;
}
/* ---------- Ohjaamo ---------- */
function suorni_req_admin_list() {
	$names = array();
	foreach ( suorni_tracks() as $t ) { $names[ (int) $t['id'] ] = suorni_nosuno( $t['title'] ) . ' – ' . suorni_nosuno( $t['artist'] ); }
	$out = array();
	foreach ( array_reverse( suorni_reqs() ) as $x ) { $out[] = array( 'n' => (int) $x['n'], 'name' => $x['name'], 'song' => isset( $names[ (int) $x['tid'] ] ) ? $names[ (int) $x['tid'] ] : '(poistettu)', 'st' => $x['st'], 'at' => (int) $x['at'] ); if ( count( $out ) >= 30 ) { break; } }
	return $out;
}
function suorni_reqact_post( $req ) {
	$n = absint( $req->get_param( 'n' ) ); $act = sanitize_key( (string) $req->get_param( 'act' ) );
	$r = suorni_reqs(); $replan = null;
	foreach ( $r as $i => $x ) {
		if ( (int) $x['n'] !== $n ) { continue; }
		if ( 'ok' === $act && 'pending' === $x['st'] ) { $r[ $i ]['st'] = 'ok'; $replan = isset( $x['ch'] ) ? $x['ch'] : ''; }
		elseif ( 'no' === $act && in_array( $x['st'], array( 'pending', 'ok' ), true ) ) { $r[ $i ]['st'] = 'no'; }
		elseif ( 'del' === $act ) { unset( $r[ $i ] ); }
		suorni_reqs_save( $r );
		if ( null !== $replan ) { suorni_ch_set( (string) $replan ); suorni_req_replan(); }
		return suorni_json( array( 'ok' => true, 'list' => suorni_req_admin_list() ) );
	}
	return new WP_Error( 'suorni_nf', 'Toivetta ei löydy.', array( 'status' => 404 ) );
}
function suorni_reqcfg_post( $req ) {
	update_option( 'suorni_reqcfg', array( 'on' => $req->get_param( 'on' ) ? 1 : 0, 'auto' => $req->get_param( 'auto' ) ? 1 : 0 ), false );
	return suorni_json( array( 'ok' => true ) );
}
add_action( 'rest_api_init', function () {
	register_rest_route( 'suorni/v1', '/radio/reqlist', array( 'methods' => 'GET', 'callback' => 'suorni_reqlist_get', 'permission_callback' => '__return_true' ) );
	register_rest_route( 'suorni/v1', '/radio/req', array( 'methods' => 'POST', 'callback' => 'suorni_req_post', 'permission_callback' => '__return_true' ) );
	register_rest_route( 'suorni/v1', '/radio/reqact', array( 'methods' => 'POST', 'callback' => 'suorni_reqact_post', 'permission_callback' => 'suorni_can' ) );
	register_rest_route( 'suorni/v1', '/radio/reqcfg', array( 'methods' => 'POST', 'callback' => 'suorni_reqcfg_post', 'permission_callback' => 'suorni_can' ) );
} );
