import React, { useEffect, useRef, useState } from 'react'

const MediaTrack = ({ track, muted }) => {
	const videoRef = useRef(null)
	const [loading, setLoading] = useState(true)
	useEffect(() => {
		if (!track || !videoRef.current) return
        
		const mediaStreamTrack = track.mediaStreamTrack || track
		try {
			videoRef.current.srcObject = new MediaStream([mediaStreamTrack])
		} catch (e) {
			videoRef.current.srcObject = null
			setLoading(false)
			return
		}
		const onPlaying = () => setLoading(false)
		const onLoaded = () => setLoading(false)
		const onWaiting = () => setLoading(true)
		videoRef.current.addEventListener('playing', onPlaying)
		videoRef.current.addEventListener('loadedmetadata', onLoaded)
		videoRef.current.addEventListener('waiting', onWaiting)
		videoRef.current.play().catch(() => {})
		return () => {
			if (!videoRef.current) return
			videoRef.current.removeEventListener('playing', onPlaying)
			videoRef.current.removeEventListener('loadedmetadata', onLoaded)
			videoRef.current.removeEventListener('waiting', onWaiting)
		}
	}, [track])
	return (
		<div className="position-relative">
			{loading && (
				<div className="position-absolute top-50 start-50 translate-middle">
					<div className="spinner-border text-primary" role="status" />
				</div>
			)}
			<video className='rounded-4' ref={videoRef} autoPlay playsInline muted={!!muted} style={{ width: '100%', height: 'auto',aspectRatio: '4/3',backgroundColor: '#000000' }} />
		</div>
	)
}

export default MediaTrack

