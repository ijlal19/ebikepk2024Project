"use client"
import { usePakistanCities } from '@/ebikeWeb/utils/usePakistanCities';
import UsedBikeAttributesFields from '@/ebikeWeb/sharedComponents/usedBikeAttributes/fields';
import { readUsedBikeAttributes, serializeUsedBikeAttributes } from '@/ebikeWeb/utils/usedBikeAttributes';
import { confirmUsedBikePrice } from '@/ebikeWeb/utils/usedBikePrice';
import React, { useState, useEffect, useRef } from "react"
import styles from './index.module.scss'
import { BrandArr, CityArr, YearArr, CcArr } from '@/ebikeWeb/constants/globalData'
import { getSortedCityOptions } from '@/ebikeWeb/utils/cityOptions'
import { getbrandData } from '@/ebikeWeb/functions/globalFuntions'
import { getVisibleBrands, sortBrandsByPriority } from '@/ebikeWeb/utils/brandUtils'
import { useRouter } from 'next/navigation'
import { TextareaAutosize, Typography } from "@mui/material"
import { cloudinaryLoader, isLoginUser } from "@/genericFunctions/geneFunc";
import { numericOnly, publishAd, uplaodImageFunc } from "@/genericFunctions/geneFunc"
import Loader from "@/ebikeWeb/sharedComponents/loader/loader"
import { checkAuthAndRedirect } from "@/ebike-panel/ebike-panel-Function/globalfunction";
import { getPublicAdLinks, publishPublicAd } from '@/ebikeWeb/utils/publicAd';
const jsCookie = require('js-cookie');
const cityOptions = getSortedCityOptions(CityArr);

type SearchableOption = {
    value: string;
    label: string;
};

type SearchableDropdownProps = {
    id: string;
    value: string;
    placeholder?: string;
    options: SearchableOption[];
    onChange: (value: string) => void;
};

const SearchableDropdown = ({ id, value, placeholder = "Search", options, onChange }: SearchableDropdownProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const dropdownRef = useRef<HTMLDivElement>(null);

    const selectedOption = options.find((option) => option.value === value);
    const filteredOptions = options.filter((option) =>
        option.label.toLowerCase().includes(searchTerm.toLowerCase())
    );

    useEffect(() => {
        setSearchTerm(selectedOption?.label || "");
    }, [selectedOption?.label]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (!dropdownRef.current?.contains(event.target as Node)) {
                setIsOpen(false);
                setSearchTerm(selectedOption?.label || "");
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [selectedOption?.label]);

    const selectOption = (option: SearchableOption) => {
        onChange(option.value);
        setSearchTerm(option.label);
        setIsOpen(false);
    };

    return (
        <div className={styles.searchable_dropdown} ref={dropdownRef}>
            <input
                id={id}
                type="text"
                autoComplete="off"
                className={styles.searchable_input}
                placeholder={placeholder}
                value={isOpen ? searchTerm : selectedOption?.label || ""}
                onFocus={() => {
                    setIsOpen(true);
                    setSearchTerm("");
                }}
                onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setIsOpen(true);
                }}
                onKeyDown={(e) => {
                    if (e.key === "Enter" && filteredOptions[0]) {
                        e.preventDefault();
                        selectOption(filteredOptions[0]);
                    }
                    if (e.key === "Escape") {
                        setIsOpen(false);
                        setSearchTerm(selectedOption?.label || "");
                    }
                }}
            />
            <button
                type="button"
                className={styles.searchable_toggle}
                aria-label="Open options"
                aria-expanded={isOpen}
                onClick={() => {
                    setSearchTerm("");
                    setIsOpen((prev) => !prev);
                }}
            >
                v
            </button>
            {isOpen && (
                <div className={styles.searchable_menu}>
                    {filteredOptions.length > 0 ? (
                        filteredOptions.map((option) => (
                            <button
                                type="button"
                                key={option.value}
                                className={`${styles.searchable_option} ${option.value === value ? styles.searchable_option_selected : ""}`}
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => selectOption(option)}
                            >
                                {option.label}
                            </button>
                        ))
                    ) : (
                        <div className={styles.searchable_empty}>No results</div>
                    )}
                </div>
            )}
        </div>
    );
};

const SellUsedBike = ({ publicSubmission = false }: { publicSubmission?: boolean }) => {

    const cityOptions = usePakistanCities();
    const [isLoading, setIsLoading] = useState(false)
    const [publishedLinks, setPublishedLinks] = useState<ReturnType<typeof getPublicAdLinks> | null>(null)
    const submitInProgress = useRef(false)
    const Router = useRouter()
    const [city, setCity] = useState('');
    const [modelYear, setModelYear] = useState('');
    const [cc, setCc] = useState('');
    const [attributes, setAttributes] = useState<Record<string,any>>(() => readUsedBikeAttributes());
    const [brand, setBrand] = useState('');
    const [title, setTitle] = useState('');
    const [metaTitle, setMetaTitle] = useState('');
    const [description, setDescription] = useState('');
    const [price, setPrice] = useState('');
    const [tag, setTag] = useState('');
    const [videoUrl, setVideoUrl] = useState('');
    const [sellerName, setSellerName] = useState('');
    const [mobile, setMobile] = useState('');
    const [submissionToken, setSubmissionToken] = useState('');
    const [isAggreed, setIsAggreed] = useState(false)
    const [msg, setMsg] = useState('')
    const [customer, setCustomer] = useState<any>('not_login')
    const [imageArr, setImageArr] = useState<string[]>([])
    const [imageFiles, setImageFiles] = useState<File[]>([]);
    const [adminToken, setAdminToken] = useState(null);
    const [brandOptions, setBrandOptions] = useState<any[]>([]);

    const router = useRouter()
    const cityDropdownOptions = cityOptions.map((e: any) => ({
        value: String(e.id),
        label: e.city_name,
    }));
    const ccDropdownOptions = CcArr.map((e: any) => ({
        value: String(e),
        label: String(e),
    }));
    const brandDropdownOptions = brandOptions.map((e: any) => ({
        value: String(e.id),
        label: e.brandName,
    }));

    useEffect(() => {
        fetchBrandOptions()
        if (publicSubmission) return
        let _isLoginUser = isLoginUser()
        if (_isLoginUser?.login) {
            setCustomer(_isLoginUser.info)
        }
        else {
            const userCookie = jsCookie.get("userData_ebike_panel");
            
            if (userCookie) {
                const userData = JSON.parse(userCookie);
                const token = userData?.accessToken;
                if (token) {
                    setAdminToken(token)
                    return
                }
            }

            setCustomer("not_login")
            Router.push('/')
        }
    }, [publicSubmission])

    const fetchBrandOptions = async () => {
        const res = await getbrandData()
        const apiBrands = Array.isArray(res) ? sortBrandsByPriority(getVisibleBrands(res)) : []
        setBrandOptions(apiBrands.length > 0 ? apiBrands : sortBrandsByPriority(getVisibleBrands(BrandArr)))
    }

    function validateVideoUrl(url: string) {
        if (!url) {
            return { valid: true, error: "Video URL required" };
        }

        try {
            const parsed = new URL(url);

            const host = parsed.hostname.replace("www.", "");

            // Allowed domains
            const allowedHosts = [
            "youtube.com",
            "youtu.be",
            "tiktok.com",
            "vt.tiktok.com",
            ];

            if (!allowedHosts.some(h => host === h || host.endsWith(`.${h}`))) {
            return { valid: false, error: "Only YouTube or TikTok links are allowed" };
            }

            // YouTube validation
            if (host.includes("youtube.com")) {
            if (
                parsed.pathname.startsWith("/watch") ||
                parsed.pathname.startsWith("/shorts/")
            ) {
                return { valid: true };
            }
            return { valid: false, error: "Invalid YouTube URL" };
            }

            if (host === "youtu.be") {
            return parsed.pathname.length > 1
                ? { valid: true }
                : { valid: false, error: "Invalid YouTube short link" };
            }

            // TikTok validation
            if (host.includes("tiktok.com")) {
            if (parsed.pathname.includes("/video/")) {
                return { valid: true };
            }
            return { valid: false, error: "Invalid TikTok video URL" };
            }

            // TikTok short URL
            if (host === "vt.tiktok.com") {
            return { valid: true };
            }

            return { valid: false, error: "Invalid video URL" };
        } catch {
            return { valid: false, error: "Invalid URL format" };
        }
    }


    const handleChange = (field: any, value: any) => {
        if (field === 'city') {
            setCity(value);
            if (String(value) !== String(city)) setAttributes(prev => ({...prev, area:''}));
        } else if (field === 'modelYear') {
            setModelYear(value);
        } else if (field === 'cc') {
            setCc(value);
        } else if (field === 'brand') {
            setBrand(value);
            if (String(value) !== String(brand)) setAttributes(prev => ({...prev, modelName:'',modelId:''}));
        } else if (field === 'title') {
            setTitle(value);
        } else if (field === 'metaTitle') {
            setMetaTitle(value);
        } else if (field === 'description') {
            setDescription(value);
        } else if (field === 'price') {
            setPrice(value);
        } else if (field === 'tag') {
            setTag(value);
        } else if (field === 'videoUrl') {
            setVideoUrl(value);
        } else if (field === 'sellerName') {
            setSellerName(value);
        } else if (field === 'mobile') {
            setMobile(value);
        }
    };

    const handelsubmit = async () => {
  
        if (isLoading || submitInProgress.current || publishedLinks) return;
        if (!publicSubmission && (!customer || customer == "not_login" || customer?.id == undefined) && !adminToken) {
            Router.push('/')
            return
        }

        if (publicSubmission && !submissionToken.trim()) {
            setMsg('Please enter your publishing token.');
            document.getElementById('submission-token')?.focus();
            return;
        }

        if (!title || title.length < 2) {
            alert("Please add title")
            return
        }
        const invalidChars = /[\/,?#$!+]/;
        if (invalidChars.test(title)) {
            alert("Please remove special characters.");
            return;
        }
        else if (!description || description.length < 4) {
            alert("Description should contain 4 or more characters")
            return
        }
        else if (!city) {
            alert("Please select city")
            return
        }
        else if (!modelYear) {
            alert("Please select model Year")
            return
        }
        else if (!brand) {
            alert("Please select brand")
            return
        }
        else if (!price) {
            alert("Please add correct price")
            return
        }
        else if (!sellerName || sellerName.length < 2) {
            alert("Please write correct seller Name")
            return
        }
        else if (!mobile || mobile.length != 11 || !numericOnly(mobile) || (publicSubmission && !/^03\d{9}$/.test(mobile))) {
            alert("Please write correct mobile number")
            return
        }
        else if (!isAggreed) {
            alert("Please checked terms and conditions")
            return
        }
        else if (validateVideoUrl(videoUrl).valid == false) {
            alert(validateVideoUrl(videoUrl).error)
            return
        }

        let optionalDetails: Record<string,any>;
        try { optionalDetails = serializeUsedBikeAttributes(attributes); }
        catch(error) { alert(error instanceof Error ? error.message : 'Please check bike details.'); return; }
        const confirmedPrice = confirmUsedBikePrice(price);
        if (!confirmedPrice) return;

        let _phone = mobile
        while (_phone.charAt(0) === '0') {
            _phone = _phone.substring(1);
        }

        let obj:any = {
            "brandId": brand,
            "cityId": city,
            "description": description,
            "mobileNumber": parseInt(_phone),
            ...confirmedPrice,
            "sellerName": sellerName,
            "title": title,
            "meta_title": metaTitle,
            "tag": tag,
            ...(!publicSubmission ? { uid: customer?.id } : {}),
            "yearId": modelYear,
            "images": imageArr,
            "videoUrl": videoUrl,
            ...optionalDetails,
            "cc": attributes.powerType === 'electric' ? null : cc || null,
            "requestedForFeatured": false
        }

        if(adminToken){
           obj["is_certified"] = true
        }

        if (publicSubmission) {
            submitInProgress.current = true;
            setIsLoading(true);
            setMsg('');
            try {
                const bike = await publishPublicAd({ ...obj, key: submissionToken.trim() });
                setSubmissionToken('');
                setPublishedLinks(getPublicAdLinks(bike, window.location.origin));
                window.scrollTo(0, 0);
            } catch (error) {
                setMsg(error instanceof Error ? error.message : 'Unable to publish ad. Please try again.');
            } finally {
                submitInProgress.current = false;
                setIsLoading(false);
            }
            return;
        }

        setIsLoading(true)
        
        let res = await publishAd(obj, adminToken ? adminToken : null)
        
        if (res.success) {
            alert('Ad submitted Successfully! Please wait for approval')
            if(!adminToken) {
                setTimeout(()=>{
                    Router.push('/used-bikes')
                },2000)
            }
            else {
                    setCity("");
                    setModelYear("");
                    setCc("");
                    setAttributes(readUsedBikeAttributes());
                    setBrand("");
                    setTitle("");
                    setMetaTitle("");
                    setDescription("");
                    setPrice("");
                    setTag("");
                    setVideoUrl("");
                    setSellerName("");
                    setMobile("");
            }
           
        }
        else {
            alert(res?.message || res?.error || 'Unable to submit the ad.')
        }
        setIsLoading(false)
        setTimeout(() => {
            window.scrollTo(0, 0)
        }, 1000);
    }

    const handleImageDelete = (index: number) => {
        setIsLoading(false)
        const updatedImages = imageArr.filter((_, i) => i !== index);
        const updatedFiles = imageFiles.filter((_, i) => i !== index);
        setImageArr(updatedImages);
        setImageFiles(updatedFiles);
    };

    const uploadSingleImage = (file: File) => {
        return new Promise<string>((resolve, reject) => {
            const reader = new FileReader()
            reader.readAsDataURL(file)

            reader.onerror = reject
            reader.onload = () => {
                const imgElement: any = document.createElement("img");
                imgElement.src = reader.result;

                imgElement.onerror = reject
                imgElement.onload = async (e: any) => {
                    try {
                        const canvas = document.createElement("canvas");
                        const max_width = 1400;

                        const scaleSize = Math.min(max_width / e.target.width, 1);
                        canvas.width = Math.round(e.target.width * scaleSize);
                        canvas.height = Math.round(e.target.height * scaleSize);

                        const ctx: any = canvas.getContext("2d")
                        ctx.drawImage(e.target, 0, 0, canvas.width, canvas.height)

                        const srcEncoded = ctx.canvas.toDataURL("image/jpeg", 0.82)
                        let obj = { file: srcEncoded, folder: 'used_bikes' }

                        let imgRes: any = await uplaodImageFunc(obj)
                        resolve(imgRes.secure_url)
                    } catch (error) {
                        reject(error)
                    }
                }
            }
        })
    }

    async function uploadImage(event: any) {
        const selectedFiles = Array.from(event.target.files || []) as File[];
        const availableSlots = 4 - imageArr.length;
        const filesToUpload = selectedFiles.slice(0, availableSlots);

        if (!filesToUpload.length) {
            event.target.value = "";
            return;
        }

        if (selectedFiles.length > availableSlots) {
            alert("You can upload maximum 4 images")
        }

        setIsLoading(true)
        try {
            const uploadedImages = await Promise.all(filesToUpload.map(uploadSingleImage))
            setImageArr((prevImages) => [...prevImages, ...uploadedImages].slice(0, 4))
            setImageFiles((prevFiles) => [...prevFiles, ...filesToUpload].slice(0, 4))
        } catch (error) {
            alert("Image upload failed")
        }
        setIsLoading(false)
        event.target.value = "";
    }

    return (
        <div className={styles.usedbike_form_main}>
            <div className={styles.form_container}>
                <Typography component="h1" className={styles.form_heading}>{publicSubmission ? 'Post a Bike Ad' : 'Sell Your Bike'}</Typography>
                {publishedLinks ? (
                    <div className={styles.form_input_div}>
                        <p role="status">Ad published successfully and approved.</p>
                        <p><a href={publishedLinks.adUrl} target="_blank" rel="noopener noreferrer">View published ad</a></p>
                        {publishedLinks.whatsappUrl ? (
                            <p><a href={publishedLinks.whatsappUrl} target="_blank" rel="noopener noreferrer nofollow">Send on WhatsApp to {mobile}</a></p>
                        ) : <p>A WhatsApp link could not be created for this number.</p>}
                        <p>WhatsApp will open with the ad link. Press Send to share it with the seller.</p>
                        <button type="button" className={styles.post_button} onClick={() => window.location.reload()}>Post another ad</button>
                    </div>
                ) : (
                <div className={styles.form_input_div} >
                    {publicSubmission && <p>No login required. Your ad will be published immediately.</p>}
                    {msg && <p role="alert">{msg}</p>}
                    {publicSubmission && (
                        <>
                            <Typography component="div">
                                <label htmlFor="submission-token" className={styles.title_label}>Publishing token*</label>
                            </Typography>
                            <Typography component="div" className={styles.input_parent}>
                                <input
                                    required
                                    type="password"
                                    id="submission-token"
                                    autoComplete="off"
                                    className={styles.title_input}
                                    placeholder="Enter your publishing token"
                                    value={submissionToken}
                                    onChange={(e) => setSubmissionToken(e.target.value)}
                                />
                            </Typography>
                        </>
                    )}
                    <Typography component="div">
                        <label htmlFor="title" className={styles.title_label}>Title*</label>
                    </Typography>

                    <Typography component="div" className={styles.input_parent}>
                        <input required type="text" id="title" className={styles.title_input} placeholder="Title"
                            onChange={(e) => handleChange('title', e.target.value)} />
                    </Typography>

                    {adminToken && (
                        <>
                            <Typography component="div">
                                <label htmlFor="metaTitle" className={styles.title_label}>Meta Title</label>
                            </Typography>

                            <Typography component="div" className={styles.input_parent}>
                                <input type="text" id="metaTitle" className={styles.title_input} placeholder="Honda CD 70 for Sale in Lahore - Best Price"
                                    onChange={(e) => handleChange('metaTitle', e.target.value)} />
                            </Typography>

                            <Typography component="div">
                                <label htmlFor="tag" className={styles.title_label}>Tags</label>
                            </Typography>

                            <Typography component="div" className={styles.input_parent}>
                                <textarea id="tag" className={styles.description_area} placeholder="electric,bike,karachi"
                                    value={tag}
                                    onChange={(e) => handleChange('tag', e.target.value)} />
                            </Typography>
                        </>
                    )}

                    <Typography component="div">
                        <label htmlFor="desc" className={styles.description_label}>Description*</label>
                    </Typography>

                    <Typography component="div" className={styles.desc_parent}>
                        <TextareaAutosize id="desc" className={styles.description_area} placeholder="Add a Description" required onChange={(e) => handleChange('description', e.target.value)} />
                    </Typography>
                    {/* <Typography component="div">
                        <label htmlFor="desc" className={styles.description_label}>Description*</label>
                    </Typography> */}
                    {imageArr.length < 4 ?
                        <input type="file" accept="image/*" multiple onChange={(e) => uploadImage(e)} className={styles.fileInput} />
                        : ""}

                    <label className={styles.label}>Images (max 4)</label>
                    <div className={styles.imagePreview}>
                        {imageArr.map((img, index) => (
                            <div key={index}>
                                <img src={cloudinaryLoader(img , 400 , 'auto')} alt={`Preview ${index}`} style={{ width: '100%', height: "100%" }} />
                                <button type="button" onClick={() => handleImageDelete(index)}>×</button>
                            </div>
                        ))}
                    </div>

                    <UsedBikeAttributesFields value={attributes} onChange={setAttributes} brandId={brand} cityId={city} />
                    <div className={styles.dropdown_div}>

                        <div className={styles.dropdown_main}>
                            <Typography component="div">
                                <label htmlFor="city" className={styles.description_label}>City*</label>
                            </Typography>
                            <Typography component="div">
                                <SearchableDropdown
                                    id="city"
                                    value={city}
                                    placeholder="Search city"
                                    options={cityDropdownOptions}
                                    onChange={(value) => handleChange('city', value)}
                                />
                            </Typography>
                        </div>

                        <div className={styles.dropdown_main}>
                            <Typography component="div">
                                <label htmlFor="model" className={styles.description_label}>Model Year*</label>
                            </Typography>
                            <Typography component="div">
                                <select name="" id="model" className={styles.section_main}
                                    onChange={(e) => handleChange('modelYear', e.target.value)}>
                                    <option value="" disabled selected hidden></option>
                                    {
                                        YearArr.map((e: any) => {
                                            return (
                                                <option key={e.year} value={e.id} className={styles.drop_option}>{e.year}</option>
                                            )
                                        })
                                    }
                                </select>
                            </Typography>
                        </div>

                        {attributes.powerType !== 'electric' && <div className={styles.dropdown_main}>
                            <Typography component="div">
                                <label htmlFor="cc" className={styles.description_label}>Engine CC (optional)</label>
                            </Typography>
                            <Typography component="div">
                                <SearchableDropdown
                                    id="cc"
                                    value={cc}
                                    placeholder="Search CC"
                                    options={ccDropdownOptions}
                                    onChange={(value) => handleChange('cc', value)}
                                />
                            </Typography>
                        </div>}
                    </div>

                    <div className={styles.dropdown_div2}>

                        <div className={styles.dropdown_main2}>
                            <Typography component="div">
                                <label htmlFor="brand" className={styles.description_label}>Brand*</label>
                            </Typography>
                            <Typography component="div">
                                <SearchableDropdown
                                    id="brand"
                                    value={brand}
                                    placeholder="Search brand"
                                    options={brandDropdownOptions}
                                    onChange={(value) => handleChange('brand', value)}
                                />
                            </Typography>
                        </div>

                        <div className={styles.dropdown_main2}>
                            <Typography component="div">
                                <label htmlFor="pkr" className={styles.description_label}>Price in PKR</label>
                            </Typography>
                            <Typography component="div">
                                <input required name="" id="pkr" type="text" className={styles.section_input} placeholder="Full price in PKR, e.g. 150000" inputMode="numeric" onChange={(e) => handleChange('price', e.target.value)} />
                            </Typography>
                        </div>

                    </div>

                    <Typography component="div">
                        <label htmlFor="urlvideo" className={styles.title_label}>Video URL (Only Youtube) Optional</label>
                    </Typography>

                    <Typography component="div" className={styles.input_parent}>
                        <input required type="text" id="urlvideo" className={styles.title_input} placeholder="Paste your bike youtube video URL" onChange={(e) => handleChange('videoUrl', e.target.value)} />
                    </Typography>

                    <Typography component="div">
                        <label htmlFor="sellername" className={styles.title_label}>Seller Name</label>
                    </Typography>

                    <Typography component="div" className={styles.input_parent}>
                        <input required type="text" id="sellername" className={styles.title_input} placeholder="Name"
                            onChange={(e) => handleChange('sellerName', e.target.value)} />
                    </Typography>

                    <Typography component="div">
                        <label htmlFor="mobile" className={styles.title_label}>Seller Mobile</label>
                    </Typography>

                    <Typography component="div" className={styles.input_parent}>
                        <input required type="number" id="mobile" className={styles.title_input} placeholder="Mobile Number"
                            onChange={(e) => handleChange('mobile', e.target.value)} />
                    </Typography>

                    <Typography component="div" className={styles.permission}><input checked={isAggreed} onChange={(e) => { setIsAggreed(e.target.checked) }} type="checkbox" /><span className={styles.permission_text}>By checking you agree to our terms & condition</span></Typography>
                    <button disabled={isLoading} className={styles.post_button} onClick={handelsubmit} >{isLoading ? 'Please wait...' : 'Post Now'}</button>
                </div>
                )}
            </div>
            <div className={styles.load_div}>
                <Loader isLoading={isLoading} />
            </div>
        </div>
    )
}

export default SellUsedBike;
