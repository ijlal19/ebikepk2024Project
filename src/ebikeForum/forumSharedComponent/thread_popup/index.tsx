import * as React from 'react';
import { postThread } from '@/ebikeForum/forumFunction/globalFuntions';
import  Thread_dropdown from '../thread_dropdown';
import Button from '@mui/material/Button';
import styles from './index.module.scss';
import Modal from '@mui/material/Modal';
import Box from '@mui/material/Box';

export default function Create_thread_popup({ open, setOpen, IsLogin, onThreadCreated }: any) {

    const [isPosting, setIsPosting] = React.useState(false);
    const [threadMessage, setMessage] = React.useState('')
    const [threadTitle, setTitle] = React.useState('')
    const [threadTag, setTag] = React.useState('')
    const [SubCateg, setSubCatgeId] = React.useState<any>('')
    const handleClose = () => { if (!isPosting) setOpen(false); };

    const handlePost = async () => {
        if (!threadTitle.trim() || !threadMessage.trim() || !SubCateg) {
            alert('Please fill in all required fields before posting your thread.')
            return
        }
        else {
            const obj = {
                title: threadTitle,
                description: threadMessage,
                user_name: IsLogin?.userFullName,
                image: "",
                video_url: "",
                user_id: IsLogin?.id,
                isVerified:IsLogin?.isVerified,
                isShow: true,
                sub_categ_id: Number(SubCateg),
                threadTag: threadTag
            }
            setIsPosting(true);
            const threadPost = await postThread(obj).catch(() => null);
            setIsPosting(false);
            if (threadPost?.success) {
                setTitle("");
                setMessage("");
                setTag("");
                setSubCatgeId("");
                handleClose();
                if (typeof onThreadCreated === "function") {
                    onThreadCreated();
                }
            } else {
                alert(threadPost?.msg || "Unable to create thread")
            }
        }
    }

    return (
        <div>
            <Modal
                open={open}
                onClose={handleClose}
                aria-labelledby="modal-modal-title"
                aria-describedby="modal-modal-description"
            >
                <Box className={styles.popup_container}>
                    <Box className={styles.popup_main}>
                        <h2 id="modal-modal-title" className={styles.dialog_title}>Start a discussion</h2>
                        <p id="modal-modal-description" className={styles.dialog_description}>Share a question or experience with the eBike community.</p>
                        <Box className={styles.title_section}>
                            <Box className={styles.logo}>{IsLogin?.userFullName?.slice(0, 1)}</Box>
                            <input aria-label="Thread title" type="text" className={styles.title_input} value={threadTitle} onChange={(e) => setTitle(e.target.value)} placeholder='Thread Title' />
                        </Box>
                        <Box className={styles.message_section}>
                            <Box>

                                <label htmlFor="44" className={styles.label}>Message<span style={{ color: 'red' }}>*</span></label>
                                <textarea name="" id="44" value={threadMessage} className={styles.message_box} onChange={(e) => setMessage(e.target.value)} placeholder='Ask your eBike question...' ></textarea>
                            </Box>
                            <Thread_dropdown setSubCatgeId={setSubCatgeId} />
                            <Box>
                                <label htmlFor="thread-tags" className={styles.label}>Tags</label>
                                <input id="thread-tags" type="text" className={styles.tag_input} value={threadTag} onChange={(e) => setTag(e.target.value)} placeholder='Add tags (optional)' />
                            </Box>
                        </Box>
                        <Box className={styles.btn_box}>
                            <Button className={styles.post_btn} disabled={isPosting} onClick={handlePost}>{isPosting ? "Posting…" : "Post thread"}</Button>
                            <Button disabled={isPosting} className={styles.cancel_btn} onClick={handleClose} disableRipple>cancel</Button>
                        </Box>
                    </Box>
                </Box>
            </Modal>
        </div>
    );
}
// "https://ebikepk-server-nodejs.herokuapp.com/api/brand/get-brand
