import React, { useContext, useEffect, useRef, useState } from 'react'
import { connect, createLocalAudioTrack, createLocalVideoTrack } from 'twilio-video'
import AppContext from './context/appContext'
import MediaTrack from './MediaTrack'
import AudioTrack from './AudioTrack'

const VideoCall = () => {
	const { getVideoToken } = useContext(AppContext)
	const [email, setEmail] = useState('')
	const [roomId, setRoomId] = useState('')
	const [room, setRoom] = useState(null)
	const [localVideo, setLocalVideo] = useState([]) // [{track, identity}]
	const [remoteVideos, setRemoteVideos] = useState([]) // [{track, identity}]
	const [isJoining, setIsJoining] = useState(false)
	const [connectingSids, setConnectingSids] = useState([])
	const [remoteAudios, setRemoteAudios] = useState([]) // [{track, identity}]
	const [localAudio, setLocalAudio] = useState(null)
	const [micOn, setMicOn] = useState(true)
	const [camOn, setCamOn] = useState(true)

	useEffect(() => () => { room && room.disconnect() }, [room])

	const setupParticipant = (p) => {
		p.tracks.forEach(pub => {
			if (pub.isSubscribed && pub.track.kind === 'video') {
				setRemoteVideos(v => v.find(x => x.track.sid === pub.track.sid) ? v : [...v, { track: pub.track, identity: p.identity }])
			}
			if (pub.isSubscribed && pub.track.kind === 'audio') {
				setRemoteAudios(a => a.find(x => x.track.sid === pub.track.sid) ? a : [...a, { track: pub.track, identity: p.identity }])
			}
		})
		p.on('trackSubscribed', t => {
			if (t.kind === 'video') {
				setRemoteVideos(v => v.find(x => x.track.sid === t.sid) ? v : [...v, { track: t, identity: p.identity }])
				setConnectingSids(s => s.filter(x => x !== p.sid))
			}
			if (t.kind === 'audio') {
				setRemoteAudios(a => a.find(x => x.track.sid === t.sid) ? a : [...a, { track: t, identity: p.identity }])
			}
		})
		p.on('trackUnsubscribed', t => {
			if (t.kind === 'video') setRemoteVideos(v => v.filter(x => x.track.sid !== t.sid))
			if (t.kind === 'audio') setRemoteAudios(a => a.filter(x => x.track.sid !== t.sid))
		})
	}

	const handleJoin = async (e) => {
		e.preventDefault()
		try {
			setIsJoining(true)
			const token = await getVideoToken(email, roomId)
			const r = await connect(token, { name: roomId, audio: micOn, video: camOn })
			// local preview
			const locals = Array.from(r.localParticipant.videoTracks.values()).map(p => p.track).filter(Boolean)
			setLocalVideo(locals.map(t => ({ track: t, identity: r.localParticipant.identity || email })))
			const auds = Array.from(r.localParticipant.audioTracks.values()).map(p => p.track).filter(Boolean)
			setLocalAudio(auds[0] || null)
			r.participants.forEach(setupParticipant)
			console.log(r);
			
			r.on('participantConnected', p => {
				setConnectingSids(s => [...s, p.sid])
				setupParticipant(p)
			})
			r.on('participantDisconnected', p => {
				setConnectingSids(s => s.filter(x => x !== p.sid))
				p.tracks.forEach(pub => {
					if (!pub.track) return
					if (pub.track.kind === 'video') setRemoteVideos(v => v.filter(x => x.track.sid !== pub.track.sid))
					if (pub.track.kind === 'audio') setRemoteAudios(a => a.filter(x => x.track.sid !== pub.track.sid))
				})
			})
			setRoom(r)
		} catch (err) {
			alert('Failed to join room')
		} finally {
			setIsJoining(false)
		}
	}

	const toggleMic = async () => {
		try {
			if (room) {
				const audTracks = Array.from(room.localParticipant.audioTracks.values()).map(p => p.track)
				if (micOn) {
					audTracks.forEach(t => t.disable())
				} else {
					if (audTracks.length) {
						audTracks.forEach(t => t.enable())
					} else {
						const track = await createLocalAudioTrack()
						await room.localParticipant.publishTrack(track)
						setLocalAudio(track)
					}
				}
			}
		} finally {
			setMicOn(!micOn)
		}
	}
	const toggleCam = async () => {
		try {
			const vid = localVideo[0]?.track
			if (room) {
				if (camOn) {
					if (vid) vid.disable()
				} else {
					if (vid) {
						vid.enable()
					} else {
						const track = await createLocalVideoTrack({ facingMode: 'user' })
						await room.localParticipant.publishTrack(track)
						setLocalVideo(v => [...v, { track, identity: room.localParticipant.identity || email }])
					}
				}
			}
		} finally {
			setCamOn(!camOn)
		}
	}

	return (
		<div className="container py-3">
			<form className="mb-3 d-flex gap-2" onSubmit={handleJoin}>
				<input className="form-control bg-dark" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={isJoining || !!room} />
				<input className="form-control bg-dark" placeholder="Room ID" value={roomId} onChange={(e) => setRoomId(e.target.value)} disabled={isJoining || !!room} />
				{!room && !isJoining && <button className="btn btn-primary" type="submit" disabled={!email || !roomId}>Join</button>}
				{isJoining && <div className="btn btn-outline-secondary disabled">Joining...</div>}
				{room && <button type="button" className="btn btn-outline-danger" onClick={() => { room.disconnect(); setRoom(null); setLocalVideo([]); setRemoteVideos([]); }}>Leave</button>}
			</form>
			<div className="d-flex gap-2 mb-3 justify-content-center">
				<button className={`btn ${micOn ? 'btn-outline-primary' : 'btn-danger'}`} onClick={toggleMic} type="button">
					<i className={`fa ${micOn ? 'fa-microphone' : 'fa-microphone-slash'}`} /> Mic
				</button>
				<button className={`btn ${camOn ? 'btn-outline-primary' : 'btn-danger'}`} onClick={toggleCam} type="button">
					<i className={`fa ${camOn ? 'fa-video-camera' : 'fa-ban'}`} /> Camera
				</button>
				<button className="btn btn-outline-secondary" type="button" onClick={()=>navigator.clipboard?.writeText(roomId)}>
					<i className="fa fa-clone" /> Copy Room ID
				</button>
			</div>
			{isJoining && <div className="position-absolute top-50 start-50 translate-middle">
				<div className="spinner-border text-primary" role="status" />
			</div>}
			<div className="row g-2">
				<div className="col-12 col-md-6">
					{localVideo.map(v => (
						<div key={v.track.sid} className="position-relative">
							<MediaTrack track={v.track} muted />
							<div className="position-absolute bottom-0 start-0 m-2 px-2 py-1 bg-dark text-white rounded d-flex align-items-center gap-2">
								<span>You</span>
								<i title={micOn ? 'Mic on' : 'Mic off'} className={`fa ${micOn ? 'fa-microphone' : 'fa-microphone-slash'}`}></i>
								<i title={camOn ? 'Camera on' : 'Camera off'} className={`fa ${camOn ? 'fa-video-camera' : 'fa-ban'}`}></i>
							</div>
						</div>
					))}
				</div>
				<div className="col-12 col-md-6 ">
					{remoteVideos.map(v => {
						const a = remoteAudios.find(x => x.identity === v.identity)
						const audioOn = !!a && a.track.isEnabled !== false
						const videoOn = v.track?.isEnabled !== false
						return (
							<div key={v.track.sid} className="position-relative">
								<MediaTrack track={v.track} />
								<div className="position-absolute bottom-0 start-0 m-2 px-2 py-1 bg-dark text-white rounded d-flex align-items-center gap-2">
									<span>{v.identity}</span>
									<i title={audioOn ? 'Mic on' : 'Mic off'} className={`fa ${audioOn ? 'fa-microphone' : 'fa-microphone-slash'}`}></i>
									<i title={videoOn ? 'Camera on' : 'Camera off'} className={`fa ${videoOn ? 'fa-video-camera' : 'fa-ban'}`}></i>
								</div>
							</div>
						)
					})}
					{connectingSids.map(sid => (
						<div key={`connecting-${sid}`} className="d-flex align-items-center justify-content-center border rounded-4" style={{ width: '100%', minHeight: 120 }}>
							<span>Connecting...</span>
						</div>
					))}
					<div className="d-none">
						{remoteAudios.map(a => <AudioTrack key={a.track.sid} track={a.track} />)}
					</div>
				</div>
			</div>
		</div>
	)
}

export default VideoCall

