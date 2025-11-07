import React, { useState, useEffect, useRef } from 'react';
import ActionSheet from 'react-native-actionsheet';
import { View, Text, TextInput, TouchableOpacity, FlatList, Image, StyleSheet, SafeAreaView, KeyboardAvoidingView, Platform } from 'react-native';
import Constants from 'expo-constants';
import io from 'socket.io-client';
import { useAuth } from "../contexts/AuthContext";
import Footer from '@/components/shared/footer';
import Layout from '@/components/shared/layout'

const getServerUrl = () => {
    const host = Constants.manifest?.debuggerHost?.split(':')[0];
    if (host) return `http://${host}:5000`;
    return Platform.OS === 'android' || Platform.OS === 'ios'
        ? 'http://192.168.100.44:5000'
        : 'http://localhost:5000';
};
const SERVER_URL = getServerUrl();

interface Mensagem {
    id: string;
    remetenteId: string;
    remetenteNome: string;
    conteudo: string;
    data: Date;
    ehRemetente: boolean;
}

interface Conversa {
    participanteId: string;
    participanteNome: string;
    ultimaMensagem: string;
    ultimaData: Date;
    totalMensagens: number;
    naoLidas: number;
    fotoPerfil?: string;
}

interface Usuario {
    _id: string;
    nome: string;
    fotoPerfil?: string;
}

interface ItemPesquisa {
    participanteId: string;
    participanteNome: string;
    fotoPerfil?: string;
    tipo: 'conversa' | 'amigo';
    ultimaMensagem?: string;
}

const ChatMobile: React.FC = () => {
    const { usuarioAtual, loading: authLoading } = useAuth();
    const userId = usuarioAtual?._id || '';

    const [socket, setSocket] = useState<any>(null);
    const [conversas, setConversas] = useState<Conversa[]>([]);
    const [amigos, setAmigos] = useState<Usuario[]>([]);
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [destinatario, setDestinatario] = useState<{ id: string; nome: string; foto?: string } | null>(null);
    const [mensagens, setMensagens] = useState<Mensagem[]>([]);
    const [novaMensagem, setNovaMensagem] = useState<string>('');
    const [carregandoHistorico, setCarregandoHistorico] = useState<boolean>(false);
    const flatListRef = useRef<FlatList>(null);
    const [isSearchFocused, setIsSearchFocused] = useState(false);
    const [mensagemSelecionada, setMensagemSelecionada] = useState<Mensagem | null>(null);
    const actionSheetRef = useRef<ActionSheet>(null);

    if (authLoading || !usuarioAtual) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>Carregando usuário...</Text>
                </View>
            </SafeAreaView>
        );
    }

    console.log(userId)

    const mostrarOpcoes = (msg: Mensagem) => {
        setMensagemSelecionada(msg);
        actionSheetRef.current?.show();
    };

    const getProfileImage = (foto?: string) => {
        if (!foto) return require('../../assets/images/avatar_default.png');
        if (foto.startsWith('http')) return { uri: foto };
        return { uri: `${SERVER_URL}/${foto.replace(/^\/+/, '')}` };
    };

    const excluirMensagem = async () => {
        if (!mensagemSelecionada || !socket || !destinatario) return;

        try {
            const res = await fetch(`${SERVER_URL}/api/mensagens/${mensagemSelecionada.id}`, {
                method: 'DELETE',
            });

            if (!res.ok) throw new Error('Erro ao excluir mensagem');

            setMensagens(prev => prev.filter(m => m.id !== mensagemSelecionada.id));

            setConversas(prev => prev.map(c => {
                if (c.participanteId === destinatario.id) {
                    return {
                        ...c,
                        totalMensagens: Math.max(c.totalMensagens - 1, 0),
                        ultimaMensagem: mensagens[mensagens.length - 2]?.conteudo || '',
                    };
                }
                return c;
            }));

            socket.emit('mensagem_excluida', {
                mensagemId: mensagemSelecionada.id,
                conversaId: destinatario.id,
            });

        } catch (err) {
            console.error('Erro ao excluir mensagem:', err);
            alert('Não foi possível excluir a mensagem');
        }
    };

    useEffect(() => {
        if (!userId) return;

        fetch(`${SERVER_URL}/api/mensagens/conversas/${userId}`)
            .then(response => response.json())
            .then(json => {
                const convs = (json.conversas?.conversas || []).map((c: any) => ({
                    participanteId: c.participanteId,
                    participanteNome: c.participanteNome,
                    ultimaMensagem: c.ultimaMensagem,
                    ultimaData: new Date(c.ultimaData),
                    totalMensagens: c.totalMensagens,
                    naoLidas: c.naoLidas,
                    fotoPerfil: c.participanteFoto
                }));
                convs.sort((a: Conversa, b: Conversa) => b.ultimaData.getTime() - a.ultimaData.getTime());
                setConversas(convs);
            })
            .catch(err => {
                console.error('Erro carregando conversas:', err);
                setConversas([]);
            });

        fetch(`${SERVER_URL}/api/amigos/buscarAmigos/${userId}`)
            .then(res => res.json())
            .then(data => {
                const amigosFiltrados = data
                    .filter((am: any) => am.status === true && am.usuario1 && am.usuario2)
                    .map((am: any) => (am.usuario1._id === userId ? am.usuario2 : am.usuario1));
                setAmigos(amigosFiltrados);
            }).catch(err => console.error('Erro ao buscar amigos:', err));
    }, [userId]);

    useEffect(() => {
        if (!userId) return;

        const sock = io(SERVER_URL);
        setSocket(sock);

        sock.on('connect', () => sock.emit('entrar', userId));

        sock.on('nova_mensagem', (msg: any) => {
            const otherId = msg.remetenteId === userId ? msg.destinatarioId : msg.remetenteId;
            const amigo = amigos.find(a => a._id === otherId);
            const participanteNome = amigo?.nome || msg.remetenteNome;
            const fotoPerfil = amigo?.fotoPerfil || msg.fotoRemetente;

            if (destinatario?.id === otherId) {
                setMensagens(prev => [...prev, {
                    id: msg.id,
                    remetenteId: msg.remetenteId,
                    remetenteNome: msg.remetenteNome,
                    conteudo: msg.conteudo,
                    data: new Date(msg.data),
                    ehRemetente: msg.remetenteId === userId
                }]);
            }

            setConversas(prev => {
                const existing = prev.find(c => c.participanteId === otherId);
                const updated = existing ? prev.map(c =>
                    c.participanteId === otherId
                        ? { ...c, ultimaMensagem: msg.conteudo, ultimaData: new Date(msg.data), naoLidas: c.naoLidas + 1 }
                        : c
                ) : [
                    {
                        participanteId: otherId,
                        participanteNome: participanteNome,
                        ultimaMensagem: msg.conteudo,
                        ultimaData: new Date(msg.data),
                        totalMensagens: 1,
                        naoLidas: 1,
                        fotoPerfil: fotoPerfil
                    },
                    ...prev
                ];
                return updated.sort((a, b) => b.ultimaData.getTime() - a.ultimaData.getTime());
            });
        });

        sock.on('connect_error', err => console.error('Erro socket:', err));

        return () => {
            sock.disconnect();
        };
    }, [userId, destinatario]);

    const abrirConversa = (id: string, nome: string, foto?: string) => {
        const conversa = conversas.find(c => c.participanteId === id);
        setDestinatario({ id, nome, foto: foto || conversa?.fotoPerfil });
        setCarregandoHistorico(true);
        setMensagens([]);
    };

    useEffect(() => {
        if (!socket || !destinatario || !userId) return;
        const { id } = destinatario;
        socket.emit('solicitar_historico', { usuarioId: userId, destinatarioId: id });

        const handler = (historico: any[]) => {
            const formatted = historico.map(msg => ({
                id: msg.id,
                remetenteId: msg.remetenteId,
                remetenteNome: msg.remetenteNome,
                conteudo: msg.texto ?? msg.conteudo,
                data: new Date(msg.data),
                ehRemetente: msg.remetenteId === userId
            }));
            setMensagens(formatted);
            setCarregandoHistorico(false);
        };

        socket.on('historico_mensagens', handler);
        return () => {
            socket.off('historico_mensagens', handler);
        };
    }, [socket, destinatario, userId]);

    const enviarMensagem = () => {
        if (!socket || !novaMensagem.trim() || !destinatario || !userId) return;
        socket.emit('enviar', { remetenteId: userId, destinatarioId: destinatario.id, texto: novaMensagem.trim() });
        setNovaMensagem('');
    };

    const conversasFiltradas = conversas.filter(c =>
        c.participanteNome.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const amigosSemConversa = amigos.filter(
        a => !conversas.some(c => c.participanteId === a._id)
    );

    const resultadosPesquisa: ItemPesquisa[] = [
        ...conversasFiltradas.map(c => ({ ...c, tipo: 'conversa' as const })),
        ...(searchQuery.trim() ? amigosSemConversa.filter(a =>
            a.nome.toLowerCase().includes(searchQuery.toLowerCase())
        ).map(a => ({
            participanteId: a._id,
            participanteNome: a.nome,
            fotoPerfil: a.fotoPerfil,
            tipo: 'amigo' as const
        })) : [])
    ];

    return (
        <Layout hideFooter={!!destinatario}>
        <SafeAreaView style={styles.container}>
            {!destinatario ? (
                <View style={{ flex: 1 }}>
                    <TextInput
                        placeholder="Pesquisar conversas..."
                        style={[styles.searchInput, isSearchFocused && styles.searchInputFocused]}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        onFocus={() => setIsSearchFocused(true)}
                        onBlur={() => setIsSearchFocused(false)}
                    />
                    {resultadosPesquisa.length === 0 ? (
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>Nenhuma conversa encontrada.</Text>
                        </View>
                    ) : (
                        <FlatList
                            data={resultadosPesquisa}
                            keyExtractor={item => item.participanteId}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={styles.conversaItem}
                                    onPress={() => abrirConversa(item.participanteId, item.participanteNome, item.fotoPerfil)}
                                >
                                    <Image source={getProfileImage(item.fotoPerfil)} style={styles.avatar} />
                                    <View style={styles.conversaInfo}>
                                        <Text style={styles.conversaNome}>{item.participanteNome}</Text>
                                        <Text style={styles.conversaMensagem}>
                                            {item.tipo === 'conversa' ? item.ultimaMensagem ?? '' : 'Iniciar nova conversa'}
                                        </Text>
                                    </View>
                                </TouchableOpacity>
                            )}
                            contentContainerStyle={[styles.listContent, { paddingBottom: 70 }]}
                        />
                    )}
                </View>
            ) : (
                <KeyboardAvoidingView
                    style={styles.chatContainer}
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    keyboardVerticalOffset={1}
                >
                    <View style={styles.chatHeader}>
                        <TouchableOpacity onPress={() => setDestinatario(null)} style={styles.backButton}>
                            <Image source={require('../../assets/images/back_button.png')} />
                        </TouchableOpacity>
                        <Image source={getProfileImage(destinatario.foto)} style={styles.avatarHeader} />
                        <Text style={styles.chatTitle}>{destinatario.nome}</Text>
                    </View>

                    {carregandoHistorico ? (
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>Carregando histórico...</Text>
                        </View>
                    ) : (
                        <FlatList
                            ref={flatListRef}
                            data={mensagens}
                            extraData={mensagens}
                            keyExtractor={item => item.id}
                            initialNumToRender={10}
                            removeClippedSubviews={true}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    onLongPress={() => item.ehRemetente && mostrarOpcoes(item)}
                                    activeOpacity={0.6}
                                    style={{ borderRadius: 10 }}
                                >
                                    <View style={[
                                        styles.mensagemContainer,
                                        item.ehRemetente ? styles.mensagemDireita : styles.mensagemEsquerda
                                    ]}>
                                        <Text style={[
                                            styles.mensagemTexto,
                                            item.ehRemetente && styles.mensagemTextoDireita
                                        ]}>
                                            {item.conteudo}
                                        </Text>
                                        <Text style={[
                                            styles.mensagemHora,
                                            item.ehRemetente && styles.mensagemHoraDireita
                                        ]}>
                                            {item.data.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </Text>
                                    </View>
                                </TouchableOpacity>
                            )}
                            contentContainerStyle={styles.messagesContent}
                            onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
                        />
                    )}

                    <View style={styles.inputContainer}>
                        <TextInput
                            style={[styles.input, isSearchFocused && styles.searchInputFocused]}
                            placeholder="Digite uma mensagem..."
                            value={novaMensagem}
                            onChangeText={setNovaMensagem}
                            onSubmitEditing={enviarMensagem}
                            onFocus={() => setIsSearchFocused(true)}
                            onBlur={() => setIsSearchFocused(false)}
                        />
                        <TouchableOpacity style={styles.sendButton} onPress={enviarMensagem}>
                            <Image source={require('../../assets/images/send_button.png')} />
                        </TouchableOpacity>
                    </View>
                </KeyboardAvoidingView>
            )}

            <ActionSheet
                ref={actionSheetRef}
                title={'O que deseja fazer?'}
                options={['Cancelar', 'Excluir']}
                cancelButtonIndex={0}
                destructiveButtonIndex={1}
                onPress={(index) => {
                    if (index === 1) {
                        excluirMensagem();
                    }
                }}
            />

        </SafeAreaView>
        </Layout>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFF' },
    searchInput: { margin: 10, padding: 10, borderRadius: 20, borderWidth: 1, backgroundColor: '#F1F3F4', borderColor: 'transparent', marginTop: '5%' },
    searchInputFocused: { borderColor: '#f6339a' },
    listContent: { paddingVertical: 10 },
    conversaItem: { flexDirection: 'row', alignItems: 'center', padding: 15, backgroundColor: '#FFF', marginHorizontal: 10, marginVertical: 5, borderRadius: 10, },
    avatar: { width: 50, height: 50, borderRadius: 25, marginRight: 12 },
    avatarHeader: { width: 50, height: 50, borderRadius: 25, marginRight: 3 },
    conversaInfo: { flex: 1 },
    conversaNome: { fontSize: 16, fontWeight: '600', color: '#2D3436' },
    conversaMensagem: { fontSize: 14, color: '#636E72', marginTop: 4 },
    badge: { backgroundColor: '#E91E63', borderRadius: 12, paddingHorizontal: 8, paddingVertical: 2, alignSelf: 'flex-start', marginTop: 4 },
    badgeText: { color: '#FFF', fontSize: 12, fontWeight: 'bold' },
    emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    emptyText: { fontSize: 16, color: '#636E72' },
    chatContainer: { flex: 1, backgroundColor: '#FFF' },
    chatHeader: { flexDirection: 'row', alignItems: 'center', padding: 15, borderBottomWidth: 1, borderBottomColor: '#ECECEC', marginTop: '2%' },
    backButton: { marginRight: 15 },
    chatTitle: { fontSize: 18, fontWeight: '600', marginLeft: 15, color: '#2D3436' },
    messagesContent: { padding: 15 },
    mensagemContainer: { maxWidth: '80%', padding: 12, borderRadius: 15, marginBottom: 10 },
    mensagemEsquerda: { backgroundColor: '#F1F3F4', alignSelf: 'flex-start' },
    mensagemDireita: { backgroundColor: '#f6339a', alignSelf: 'flex-end' },
    mensagemTexto: { fontSize: 16 },
    mensagemTextoDireita: { color: '#FFF' },
    mensagemHora: { fontSize: 10, marginTop: 4, color: '#636E72' },
    mensagemHoraDireita: { color: 'rgba(255,255,255,0.7)' },
    inputContainer: { flexDirection: 'row', padding: 15, borderTopWidth: 1, borderTopColor: '#ECECEC', backgroundColor: '#FFF' },
    input: { flex: 1, backgroundColor: '#F1F3F4', borderRadius: 25, paddingHorizontal: 20, fontSize: 16, marginRight: 10, borderWidth: 1, borderColor: 'transparent', height: 45 },
    sendButton: { paddingVertical: 12, paddingHorizontal: 20, justifyContent: 'center' }
});

export default ChatMobile;